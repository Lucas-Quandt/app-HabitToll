import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useHabitToll } from '../context/HabitTollContext';
import { validateHabitPhoto } from '../services/aiValidator';

export default function TollChallengeScreen({ route, navigation }) {
  const { appId, appName, habitId } = route.params || {};
  const {
    apps,
    getHabit,
    unlockDuration,
    canUseEmergencyToday,
    effectiveApiKey,
    hasAiConfigured,
    payToll,
    useEmergencyUnlock,
  } = useHabitToll();

  const validationTimerRef = useRef(null);

  const [step, setStep] = useState('locked'); // 'locked' | 'validating' | 'approved' | 'rejected'
  const [isOpeningCamera, setIsOpeningCamera] = useState(false);
  const [capturedPhotoUri, setCapturedPhotoUri] = useState(null);
  const [unlockMethod, setUnlockMethod] = useState('photo');
  const [validationFeedback, setValidationFeedback] = useState('');
  const [validationError, setValidationError] = useState(null);
  const [usedRealAi, setUsedRealAi] = useState(false);

  const app = apps.find((item) => item.id === appId);
  const habit = app ? app.habit : getHabit(habitId);
  const resolvedAppName = app ? app.name : appName || 'Aplicativo';
  const resolvedAppIcon = app ? app.icon : 'apps';
  const resolvedAppColor = app ? app.color : '#4F46E5';

  useEffect(() => {
    return () => {
      if (validationTimerRef.current) {
        clearTimeout(validationTimerRef.current);
      }
    };
  }, []);

  const runSimulatedValidation = (photoUri = null) => {
    setCapturedPhotoUri(photoUri);
    setUnlockMethod('photo');
    setUsedRealAi(false);
    setValidationError(null);
    setValidationFeedback('');
    setStep('validating');

    validationTimerRef.current = setTimeout(() => {
      payToll(appId, photoUri);
      setValidationFeedback(
        hasAiConfigured
          ? 'Validação simulada concluída para demonstração.'
          : 'Modo simulação ativo. Adicione uma chave Gemini em Configurar para validar fotos com IA real.'
      );
      setStep('approved');
    }, 1200);
  };

  const runAiValidation = async (photo) => {
    setCapturedPhotoUri(photo?.uri || null);
    setUnlockMethod('photo');
    setUsedRealAi(true);
    setValidationError(null);
    setValidationFeedback('');
    setStep('validating');

    try {
      const result = await validateHabitPhoto({
        apiKey: effectiveApiKey,
        base64Image: photo?.base64,
        habit,
      });

      setValidationFeedback(result.reason);

      if (result.approved) {
        payToll(appId, photo?.uri || null);
        setStep('approved');
      } else {
        setStep('rejected');
      }
    } catch (error) {
      setValidationError(
        error?.message || 'Não foi possível conectar à IA para validar a foto.'
      );
      setStep('rejected');
    }
  };

  const handleOpenCamera = async () => {
    if (isOpeningCamera) {
      return;
    }

    try {
      setIsOpeningCamera(true);
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária',
          'Ative o acesso à câmera para fotografar o hábito ou use o modo de simulação.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.4,
        base64: hasAiConfigured,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const photo = result.assets[0];
      if (hasAiConfigured && photo.base64) {
        await runAiValidation(photo);
      } else {
        runSimulatedValidation(photo.uri || null);
      }
    } catch (error) {
      console.warn('Erro ao abrir câmera:', error);
      Alert.alert(
        'Não foi possível abrir a câmera',
        'Verifique a câmera do emulador ou use a opção "Simular prova rápida".'
      );
    } finally {
      setIsOpeningCamera(false);
    }
  };

  const handleEmergency = () => {
    if (!canUseEmergencyToday) {
      Alert.alert(
        'Emergência já utilizada hoje',
        'Você já usou seu 1 desbloqueio gratuito de hoje. Pague o pedágio com um hábito para liberar o app!'
      );
      return;
    }

    Alert.alert(
      'Usar Modo Emergência?',
      `Você liberará ${resolvedAppName} por ${unlockDuration} minutos sem foto. Esse recurso só pode ser usado 1 vez por dia.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Liberar agora',
          onPress: () => {
            const success = useEmergencyUnlock(appId);
            if (success) {
              setUnlockMethod('emergency');
              setUsedRealAi(false);
              setValidationFeedback('');
              setStep('approved');
            }
          },
        },
      ]
    );
  };

  if (step === 'validating') {
    return (
      <View style={styles.centerScreen}>
        <View style={styles.stateCard}>
          {capturedPhotoUri ? (
            <Image
              source={{ uri: capturedPhotoUri }}
              style={styles.previewThumb}
            />
          ) : (
            <View
              style={[
                styles.bigIconCircle,
                { backgroundColor: `${habit.color}18` },
              ]}
            >
              <Ionicons name={habit.icon} size={40} color={habit.color} />
            </View>
          )}
          <ActivityIndicator
            size="large"
            color="#10B981"
            style={styles.loader}
          />
          <Text style={styles.stateTitle}>
            {usedRealAi ? 'IA analisando sua foto...' : 'Validando seu pedágio...'}
          </Text>
          <Text style={styles.stateSubtitle}>
            {usedRealAi
              ? `Gemini Flash verificando a prova de "${habit.title}"...`
              : `Conferindo a prova de "${habit.title}" para liberar ${resolvedAppName}.`}
          </Text>
        </View>
      </View>
    );
  }

  if (step === 'rejected') {
    const isError = Boolean(validationError);

    return (
      <View style={styles.centerScreen}>
        <View style={styles.stateCard}>
          {capturedPhotoUri ? (
            <Image
              source={{ uri: capturedPhotoUri }}
              style={styles.previewThumb}
            />
          ) : (
            <View style={[styles.bigIconCircle, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons
                name={isError ? 'cloud-offline-outline' : 'close-circle'}
                size={44}
                color="#DC2626"
              />
            </View>
          )}

          <View style={styles.rejectedBadge}>
            <Ionicons
              name={isError ? 'alert-circle' : 'close-circle'}
              size={14}
              color="#B91C1C"
            />
            <Text style={styles.rejectedBadgeText}>
              {isError ? 'Falha na validação por IA' : 'Pedágio não confirmado'}
            </Text>
          </View>

          <Text style={styles.stateTitle}>
            {isError ? 'Não foi possível validar' : 'Tente mostrar o hábito de perto'}
          </Text>

          <Text style={styles.stateSubtitle}>
            {isError
              ? validationError
              : validationFeedback || `A IA não identificou "${habit.title}" na foto.`}
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.primaryButton}
            onPress={handleOpenCamera}
            disabled={isOpeningCamera}
          >
            <Ionicons name="camera" size={18} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>Tirar outra foto</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.secondaryButton}
            onPress={() => setStep('locked')}
          >
            <Text style={styles.secondaryButtonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (step === 'approved') {
    const isEmergency = unlockMethod === 'emergency';

    return (
      <View style={styles.centerScreen}>
        <View style={styles.stateCard}>
          <View
            style={[
              styles.bigIconCircle,
              { backgroundColor: isEmergency ? '#FEF3C7' : '#D1FAE5' },
            ]}
          >
            <Ionicons
              name={isEmergency ? 'flash' : 'checkmark-circle'}
              size={44}
              color={isEmergency ? '#D97706' : '#059669'}
            />
          </View>

          <Text style={styles.stateTitle}>
            {isEmergency ? 'Emergência ativada!' : 'Pedágio aprovado!'}
          </Text>
          <Text style={styles.stateSubtitle}>
            {resolvedAppName} foi liberado por{' '}
            <Text style={styles.boldText}>{unlockDuration} minutos</Text>. O
            cronômetro já está rodando na tela inicial.
          </Text>

          {validationFeedback ? (
            <View
              style={[
                styles.feedbackPill,
                usedRealAi ? styles.feedbackPillAi : styles.feedbackPillSim,
              ]}
            >
              <Ionicons
                name={usedRealAi ? 'sparkles' : 'information-circle'}
                size={16}
                color={usedRealAi ? '#4338CA' : '#475569'}
              />
              <Text
                style={[
                  styles.feedbackPillText,
                  usedRealAi ? styles.feedbackPillTextAi : styles.feedbackPillTextSim,
                ]}
              >
                {usedRealAi ? `IA Gemini: ${validationFeedback}` : validationFeedback}
              </Text>
            </View>
          ) : null}

          {!isEmergency ? (
            <View style={styles.rewardPill}>
              <Ionicons name="flame" size={16} color="#EA580C" />
              <Text style={styles.rewardPillText}>
                Hábito registrado no histórico e na sua sequência!
              </Text>
            </View>
          ) : null}

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.primaryButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.primaryButtonText}>Voltar ao início</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.lockCard}>
        <View style={styles.badgesRow}>
          <View style={styles.lockBadge}>
            <Ionicons name="lock-closed" size={14} color="#4338CA" />
            <Text style={styles.lockBadgeText}>Bloqueio Inteligente</Text>
          </View>

          <View
            style={[
              styles.aiStatusPill,
              hasAiConfigured ? styles.aiStatusActive : styles.aiStatusSim,
            ]}
          >
            <Ionicons
              name="sparkles"
              size={12}
              color={hasAiConfigured ? '#047857' : '#64748B'}
            />
            <Text
              style={[
                styles.aiStatusText,
                hasAiConfigured
                  ? styles.aiStatusTextActive
                  : styles.aiStatusTextSim,
              ]}
            >
              {hasAiConfigured ? 'IA Gemini ativa' : 'Modo simulação'}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.appCircle,
            { backgroundColor: `${resolvedAppColor}16` },
          ]}
        >
          <Ionicons
            name={resolvedAppIcon}
            size={42}
            color={resolvedAppColor}
          />
        </View>

        <Text style={styles.promptText}>
          Para liberar{' '}
          <Text style={styles.highlightText}>{unlockDuration} minutos</Text> de{' '}
          <Text style={styles.highlightText}>{resolvedAppName}</Text>,{' '}
          {habit.promptAction}.
        </Text>

        <View style={styles.habitBox}>
          <View
            style={[
              styles.habitIconBox,
              { backgroundColor: `${habit.color}20` },
            ]}
          >
            <Ionicons name={habit.icon} size={22} color={habit.color} />
          </View>
          <View style={styles.habitBoxText}>
            <Text style={styles.habitLabel}>Moeda de troca configurada</Text>
            <Text style={styles.habitTitle}>{habit.title}</Text>
          </View>
        </View>

        <View style={styles.antiCheatRow}>
          <Ionicons name="shield-outline" size={16} color="#64748B" />
          <Text style={styles.antiCheatText}>
            {hasAiConfigured
              ? 'A foto é tirada na hora pela câmera (sem galeria) e analisada pela IA Gemini Flash.'
              : 'A foto é tirada na hora pela câmera (sem galeria). Configure sua chave Gemini na aba Configurar para ativar a IA.'}
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.primaryButton, isOpeningCamera && styles.buttonDisabled]}
          onPress={handleOpenCamera}
          disabled={isOpeningCamera}
        >
          <Ionicons name="camera" size={20} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>
            {isOpeningCamera ? 'Abrindo câmera...' : 'Pagar Pedágio (Câmera)'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.secondaryButton}
          onPress={() => runSimulatedValidation(null)}
        >
          <Ionicons name="sparkles-outline" size={18} color="#0F172A" />
          <Text style={styles.secondaryButtonText}>
            Simular prova rápida (Emulador)
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        activeOpacity={0.8}
        style={[
          styles.emergencyCard,
          !canUseEmergencyToday && styles.emergencyCardDisabled,
        ]}
        onPress={handleEmergency}
      >
        <View style={styles.emergencyIconBox}>
          <Ionicons
            name="flash"
            size={20}
            color={canUseEmergencyToday ? '#D97706' : '#94A3B8'}
          />
        </View>
        <View style={styles.emergencyTextBox}>
          <Text style={styles.emergencyTitle}>
            Modo Emergência ({canUseEmergencyToday ? '1 disponível hoje' : 'já usado hoje'})
          </Text>
          <Text style={styles.emergencySubtitle}>
            Libera sem foto em caso de urgência real (1x por dia).
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 32,
  },
  lockCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 18,
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EEF2FF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  lockBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4338CA',
  },
  aiStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 999,
  },
  aiStatusActive: {
    backgroundColor: '#D1FAE5',
  },
  aiStatusSim: {
    backgroundColor: '#F1F5F9',
  },
  aiStatusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  aiStatusTextActive: {
    color: '#047857',
  },
  aiStatusTextSim: {
    color: '#64748B',
  },
  appCircle: {
    width: 82,
    height: 82,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  promptText: {
    fontSize: 19,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 27,
    marginBottom: 18,
  },
  highlightText: {
    color: '#059669',
  },
  habitBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  habitIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  habitBoxText: {
    flex: 1,
  },
  habitLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  habitTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  antiCheatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  antiCheatText: {
    flex: 1,
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#10B981',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    width: '100%',
    marginTop: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '600',
  },
  emergencyCard: {
    marginTop: 14,
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#FDE68A',
    flexDirection: 'row',
    alignItems: 'center',
  },
  emergencyCardDisabled: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
    opacity: 0.8,
  },
  emergencyIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  emergencyTextBox: {
    flex: 1,
  },
  emergencyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  emergencySubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  centerScreen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    padding: 20,
  },
  stateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  previewThumb: {
    width: 118,
    height: 118,
    borderRadius: 18,
    marginBottom: 14,
  },
  bigIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  rejectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEE2E2',
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 999,
    marginBottom: 10,
  },
  rejectedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B91C1C',
  },
  loader: {
    marginVertical: 10,
  },
  stateTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  stateSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    marginBottom: 16,
  },
  boldText: {
    fontWeight: '700',
    color: '#0F172A',
  },
  feedbackPill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  feedbackPillAi: {
    backgroundColor: '#EEF2FF',
  },
  feedbackPillSim: {
    backgroundColor: '#F1F5F9',
  },
  feedbackPillText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    lineHeight: 17,
  },
  feedbackPillTextAi: {
    color: '#3730A3',
  },
  feedbackPillTextSim: {
    color: '#475569',
  },
  rewardPill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 18,
  },
  rewardPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C2410C',
    flex: 1,
  },
});
