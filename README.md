# HabitToll — Bloqueador por Pedágio de Hábito

Aplicativo mobile desenvolvido em **React Native + Expo** como Projeto Integrador.

O **HabitToll** transforma o impulso de abrir redes sociais (Instagram, TikTok, YouTube, X) em uma recompensa condicional: antes de liberar alguns minutos de uso, o usuário precisa pagar um **"pedágio" saudável** — como beber água, ler, alongar, organizar o ambiente ou cumprir um desafio personalizado — comprovado por uma foto tirada na hora e validada por **Inteligência Artificial (Gemini)**.

---

## Como funciona na prática

1. **Configuração do Pedágio:** escolha quais aplicativos deseja monitorar, defina o tempo de liberação (`5`, `15` ou `30 min`) e vincule um hábito padrão ou crie seus próprios **desafios personalizados**.
2. **Bloqueio Inteligente:** ao tentar abrir um app restrito, surge a tela de pedágio informando qual hábito precisa ser comprovado para liberar o acesso.
3. **Prova Rápida (sem galeria):** a câmera abre diretamente para tirar a foto no momento, evitando trapaças com fotos antigas.
4. **Validação por IA e Liberação:** a foto comprimida é enviada via `fetch` para a API do **Google Gemini** (`gemini-3.5-flash-lite` com fallback automático). Se o hábito for confirmado, o app é liberado com cronômetro regressivo e registrado no histórico e na sequência de dias (*streak*).
5. **Modo Emergência:** permite **1 desbloqueio gratuito por dia** sem foto para casos de urgência real.

---

## Funcionalidades implementadas (MVP — Sprint 1)

- **Navegação combinada:** barra de abas inferiores (*Início*, *Configurar*, *Histórico*) com ícones `@expo/vector-icons` + navegação em pilha (*Stack Navigator*) passando parâmetros (`route.params`) para a tela de pedágio.
- **Componentização:** componentes reutilizáveis com `props` (`AppTollCard`, `HabitOptionCard`, `StatBadge`).
- **Listagens dinâmicas:** uso de `FlatList` com filtros e tratamento visual para listas vazias (`ListEmptyComponent`).
- **Desafios personalizados:** criação e remoção de desafios próprios que já funcionam com a validação por IA.
- **Validação real por IA + Modo Simulação:** suporte à API do Gemini via `fetch` e opção de simulação rápida para testes sem chave/webcam.
- **Persistência local (`AsyncStorage`):** apps configurados, desafios personalizados, tempo de liberação, cronômetro ativo, *streak*, uso da emergência do dia, histórico e chave da IA permanecem salvos ao fechar e reabrir o aplicativo.

---

## Tecnologias utilizadas

- **React Native** + **Expo (SDK 58)**
- **React Navigation** (`@react-navigation/native`, `@react-navigation/bottom-tabs`, `@react-navigation/native-stack`)
- **@react-native-async-storage/async-storage** (persistência local)
- **expo-image-picker** (captura de foto pela câmera nativa sem galeria)
- **@expo/vector-icons** (ícones `Ionicons`)
- **Google Gemini API** (validação visual multimodal via `fetch`)

---

## Estrutura de pastas

```text
app-HabitToll/
├── App.js                            # Navegação (Bottom Tabs + Native Stack) e Provider
├── app.json                          # Configurações do Expo e permissões de câmera
├── .env.example                      # Modelo de variável de ambiente para a chave Gemini
└── src/
    ├── components/                   # Componentes reutilizáveis com props
    │   ├── AppTollCard.js
    │   ├── HabitOptionCard.js
    │   └── StatBadge.js
    ├── context/
    │   └── HabitTollContext.js       # Estado global + persistência com AsyncStorage
    ├── data/
    │   └── mockData.js               # Apps padrão, hábitos iniciais e durações
    ├── screens/
    │   ├── HomeScreen.js             # Aba Início (resumo, filtros e lista de apps)
    │   ├── TollChallengeScreen.js    # Tela Stack de bloqueio, câmera, IA e emergência
    │   ├── ConfigScreen.js           # Aba Configurar (apps, desafios e chave da IA)
    │   └── HistoryScreen.js          # Aba Histórico (streaks e registro de desbloqueios)
    └── services/
        └── aiValidator.js            # Integração REST com a API do Gemini via fetch
```

---

## Como rodar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) (LTS)
- **Android Studio** com um Emulador Android configurado **ou** o aplicativo **Expo Go** instalado no celular

### 1. Clonar e instalar as dependências

```bash
git clone https://github.com/Lucas-Quandt/app-HabitToll.git
cd app-HabitToll
npm install
```

### 2. Iniciar o aplicativo

Abra o emulador no Android Studio e execute:

```bash
npx expo start --android
```

> **Windows (PowerShell):** caso o sistema bloqueie o `npx.ps1`, use `npx.cmd`:
> ```powershell
> npx.cmd expo start --android
> ```

Para rodar no celular físico via **Expo Go**, rode `npx expo start` (ou `npx.cmd expo start`) e escaneie o QR Code com o celular na mesma rede Wi-Fi.

### 3. Ativar a validação real por IA (opcional)

Sem chave configurada, o app funciona normalmente em **Modo Simulação**. Para ativar a validação real de fotos com o **Google Gemini**:

1. Gere uma chave gratuita no [Google AI Studio](https://aistudio.google.com/apikey).
2. Escolha uma das duas opções:
   - **Direto pelo app:** abra a aba **Configurar**, role até **Validação por IA (Gemini Flash)**, cole sua chave e toque em **Salvar chave**.
   - **Via arquivo `.env`:** copie `.env.example` para `.env` na raiz do projeto e preencha:
     ```env
     EXPO_PUBLIC_GEMINI_API_KEY=sua_chave_aqui
     ```
     Depois reinicie o Expo com `npx expo start --android -c`.

> **Dica para Emulador no Android Studio:** para usar a webcam do PC na câmera do emulador, abra o *Device Manager* → edite o dispositivo → *Additional / Advanced Settings* → *Camera (Back)* → selecione **Webcam0** e inicie o emulador usando **Cold Boot**.

---

## Limitações conhecidas do MVP (Sprint 1)

- O bloqueio em nível de sistema operacional (interceptar aplicativos abertos fora do HabitToll via `AccessibilityService` no Android ou `FamilyControls` no iOS) exige código nativo fora do Expo Go. Neste MVP, o fluxo de bloqueio e liberação é gerenciado dentro do próprio HabitToll.
