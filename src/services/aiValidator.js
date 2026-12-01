const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
];

function getAiStudioEndpoint(model) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

function getVertexExpressEndpoint(model) {
  return `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`;
}

function parseAiResponse(rawText) {
  const cleaned = (rawText || '').trim();

  try {
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (typeof parsed.approved === 'boolean') {
        return {
          approved: parsed.approved,
          reason:
            typeof parsed.reason === 'string' && parsed.reason.trim()
              ? parsed.reason.trim()
              : parsed.approved
                ? 'Hábito confirmado pela IA.'
                : 'A imagem não corresponde ao hábito configurado.',
        };
      }
    }
  } catch {
    // fallback para parsing de texto simples abaixo
  }

  const upper = cleaned.toUpperCase();
  const approved =
    upper.startsWith('SIM') ||
    upper.includes('"APPROVED": TRUE') ||
    upper.includes('"APPROVED":TRUE');

  return {
    approved,
    reason:
      cleaned.length > 0 && cleaned.length < 180
        ? cleaned
        : approved
          ? 'Hábito confirmado pela IA.'
          : 'A IA não confirmou o hábito nesta foto.',
  };
}

async function callGeminiEndpoint({ endpoint, apiKey, payload, signal }) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload),
    signal,
  });

  const data = await response.json().catch(() => ({}));
  return { response, data };
}

export async function validateHabitPhoto({ apiKey, base64Image, habit }) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('Chave da API Gemini não configurada.');
  }

  if (!base64Image) {
    throw new Error('Não foi possível ler os dados da foto capturada.');
  }

  const prompt = [
    'Você é o validador visual do aplicativo HabitToll.',
    `Hábito exigido: "${habit.title}".`,
    `Pergunta de verificação: ${habit.aiQuestion}`,
    'Analise a imagem com bom senso e responda APENAS em JSON válido neste formato exato:',
    '{"approved": true ou false, "reason": "frase curta em português com no máximo 15 palavras explicando o que você viu"}',
  ].join('\n');

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  let lastResponse = null;
  let lastData = null;

  try {
    for (const model of FALLBACK_MODELS) {
      let { response, data } = await callGeminiEndpoint({
        endpoint: getAiStudioEndpoint(model),
        apiKey: cleanKey,
        payload,
        signal: controller.signal,
      });

      if (
        !response.ok &&
        cleanKey.startsWith('AQ.') &&
        (response.status === 401 || response.status === 403)
      ) {
        const vertexResult = await callGeminiEndpoint({
          endpoint: getVertexExpressEndpoint(model),
          apiKey: cleanKey,
          payload,
          signal: controller.signal,
        });

        if (vertexResult.response.ok) {
          response = vertexResult.response;
          data = vertexResult.data;
        }
      }

      lastResponse = response;
      lastData = data;

      if (response.ok) {
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((part) => part.text || '')
            .join('') || '';

        if (!text) {
          throw new Error('A IA não retornou uma resposta válida para esta imagem.');
        }

        return parseAiResponse(text);
      }

      // Se for erro temporário de demanda/modelo indisponível, tenta o próximo modelo da lista
      const retryableStatus =
        response.status === 404 ||
        response.status === 429 ||
        response.status === 500 ||
        response.status === 503;

      if (!retryableStatus) {
        break;
      }
    }

    const apiMessage = lastData?.error?.message;
    if (
      lastResponse?.status === 400 ||
      lastResponse?.status === 401 ||
      lastResponse?.status === 403
    ) {
      throw new Error(
        apiMessage || 'Chave da API inválida ou sem permissão no Google AI Studio.'
      );
    }
    if (lastResponse?.status === 429) {
      throw new Error('Limite de requisições da API atingido. Tente novamente em instantes.');
    }
    if (lastResponse?.status === 503) {
      throw new Error(
        'Os servidores da IA estão com pico de demanda agora. Tente novamente em alguns segundos.'
      );
    }
    throw new Error(
      apiMessage || `Erro na API Gemini (HTTP ${lastResponse?.status || 'desconhecido'}).`
    );
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('A validação demorou demais (tempo esgotado). Verifique a internet.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
