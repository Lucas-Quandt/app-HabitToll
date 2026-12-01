import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHabitToll } from '../context/HabitTollContext';
import { UNLOCK_DURATIONS } from '../data/mockData';
import HabitOptionCard from '../components/HabitOptionCard';

export default function ConfigScreen() {
  const {
    apps,
    habits,
    customHabits,
    unlockDuration,
    setUnlockDuration,
    toggleAppEnabled,
    setAppHabit,
    addCustomHabit,
    removeCustomHabit,
    geminiApiKey,
    setGeminiApiKey,
    hasAiConfigured,
    isUsingEnvKey,
  } = useHabitToll();

  const [newChallenge, setNewChallenge] = useState('');
  const [keyDraft, setKeyDraft] = useState(geminiApiKey);

  useEffect(() => {
    setKeyDraft(geminiApiKey);
  }, [geminiApiKey]);

  const handleAddChallenge = () => {
    const trimmed = newChallenge.trim();
    if (!trimmed) {
      Alert.alert(
        'Digite um desafio',
        'Exemplo: "Mostrar um tênis de corrida", "Mostrar uma caneta" ou "Caderno de estudos".'
      );
      return;
    }

    addCustomHabit(trimmed);
    setNewChallenge('');
  };

  const handleRemoveChallenge = (habit) => {
    Alert.alert(
      'Remover desafio?',
      `Deseja remover "${habit.title}" da lista de desafios?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => removeCustomHabit(habit.id),
        },
      ]
    );
  };

  const handleSaveKey = () => {
    const trimmed = keyDraft.trim();
    setGeminiApiKey(trimmed);
    Alert.alert(
      trimmed ? 'IA Gemini ativada!' : 'Chave removida',
      trimmed
        ? 'Sua chave foi salva no dispositivo. Agora as fotos tiradas na câmera serão validadas pela IA.'
        : 'Sem chave salva no app. O app usará o arquivo .env (se existir) ou o modo simulação.'
    );
  };

  const handleClearKey = () => {
    setKeyDraft('');
    setGeminiApiKey('');
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={apps}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.sectionTitle}>Tempo de liberação por pedágio</Text>
            <Text style={styles.sectionSubtitle}>
              Escolha quantos minutos cada hábito cumprido libera.
            </Text>

            <View style={styles.durationRow}>
              {UNLOCK_DURATIONS.map((minutes) => {
                const selected = unlockDuration === minutes;
                return (
                  <TouchableOpacity
                    key={minutes}
                    activeOpacity={0.8}
                    style={[
                      styles.durationButton,
                      selected && styles.durationButtonSelected,
                    ]}
                    onPress={() => setUnlockDuration(minutes)}
                  >
                    <Text
                      style={[
                        styles.durationText,
                        selected && styles.durationTextSelected,
                      ]}
                    >
                      {minutes} min
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.customCard}>
              <View style={styles.customHeader}>
                <Ionicons name="star" size={18} color="#EC4899" />
                <Text style={styles.customTitle}>Criar desafio personalizado</Text>
              </View>
              <Text style={styles.sectionSubtitle}>
                Escreva qualquer desafio que a câmera possa comprovar para a IA validar.
              </Text>

              <View style={styles.customInputRow}>
                <TextInput
                  style={styles.customInput}
                  value={newChallenge}
                  onChangeText={setNewChallenge}
                  placeholder="Ex: Mostrar uma caneta, Tênis de corrida..."
                  placeholderTextColor="#94A3B8"
                  returnKeyType="done"
                  onSubmitEditing={handleAddChallenge}
                />
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={styles.addButton}
                  onPress={handleAddChallenge}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.addButtonText}>Criar</Text>
                </TouchableOpacity>
              </View>

              {customHabits.length > 0 ? (
                <View style={styles.customList}>
                  {customHabits.map((habit) => (
                    <View key={habit.id} style={styles.customPill}>
                      <Ionicons name="star" size={13} color={habit.color} />
                      <Text style={styles.customPillText} numberOfLines={1}>
                        {habit.title}
                      </Text>
                      <TouchableOpacity
                        hitSlop={8}
                        onPress={() => handleRemoveChallenge(habit)}
                      >
                        <Ionicons name="close-circle" size={16} color="#94A3B8" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>

            <Text style={[styles.sectionTitle, styles.appsTitle]}>
              Apps e moedas de troca
            </Text>
            <Text style={styles.sectionSubtitle}>
              Ative os aplicativos que deseja restringir e escolha o desafio de cada um.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.appCard, !item.enabled && styles.appCardInactive]}>
            <View style={styles.appHeader}>
              <View style={[styles.appIconBox, { backgroundColor: `${item.color}16` }]}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>

              <View style={styles.appMeta}>
                <Text style={styles.appName}>{item.name}</Text>
                <Text style={styles.appCategory}>{item.category}</Text>
              </View>

              <Switch
                value={item.enabled}
                onValueChange={() => toggleAppEnabled(item.id)}
                trackColor={{ false: '#CBD5E1', true: '#6EE7B7' }}
                thumbColor={item.enabled ? '#059669' : '#F8FAFC'}
              />
            </View>

            {item.enabled ? (
              <View style={styles.habitsSection}>
                <Text style={styles.habitsLabel}>Desafio exigido:</Text>
                <View style={styles.habitsGrid}>
                  {habits.map((habit) => (
                    <HabitOptionCard
                      key={habit.id}
                      habit={habit}
                      selected={item.habitId === habit.id}
                      onSelect={(habitId) => setAppHabit(item.id, habitId)}
                    />
                  ))}
                </View>
              </View>
            ) : (
              <Text style={styles.disabledHint}>
                Ative a chave acima para exigir pedágio ao abrir este app.
              </Text>
            )}
          </View>
        )}
        ListFooterComponent={
          <View style={styles.aiCard}>
            <View style={styles.aiHeader}>
              <View style={styles.aiTitleRow}>
                <Ionicons name="sparkles" size={18} color="#4F46E5" />
                <Text style={styles.aiTitle}>Validação por IA (Gemini Flash)</Text>
              </View>
              <View
                style={[
                  styles.aiBadge,
                  hasAiConfigured ? styles.aiBadgeActive : styles.aiBadgeInactive,
                ]}
              >
                <Text
                  style={[
                    styles.aiBadgeText,
                    hasAiConfigured
                      ? styles.aiBadgeTextActive
                      : styles.aiBadgeTextInactive,
                  ]}
                >
                  {hasAiConfigured ? 'IA Ativa' : 'Simulação'}
                </Text>
              </View>
            </View>

            <Text style={styles.aiSubtitle}>
              {isUsingEnvKey
                ? 'Chave detectada automaticamente via arquivo .env (EXPO_PUBLIC_GEMINI_API_KEY).'
                : 'Cole sua chave gratuita do Google AI Studio para validar as fotos da câmera com IA real.'}
            </Text>

            <TextInput
              style={styles.apiInput}
              value={keyDraft}
              onChangeText={setKeyDraft}
              placeholder="Cole sua Gemini API Key (AIza... ou AQ....)"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
            />

            <View style={styles.aiButtonsRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.saveKeyButton}
                onPress={handleSaveKey}
              >
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                <Text style={styles.saveKeyButtonText}>Salvar chave</Text>
              </TouchableOpacity>

              {geminiApiKey ? (
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.clearKeyButton}
                  onPress={handleClearKey}
                >
                  <Text style={styles.clearKeyButtonText}>Remover</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Nenhum aplicativo disponível.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 18,
  },
  durationRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  durationButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  durationButtonSelected: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  durationText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  durationTextSelected: {
    color: '#FFFFFF',
  },
  customCard: {
    marginTop: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  customTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  customInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  customInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#0F172A',
  },
  addButton: {
    backgroundColor: '#10B981',
    borderRadius: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  customList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  customPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    maxWidth: '100%',
  },
  customPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    maxWidth: 200,
  },
  appsTitle: {
    marginTop: 20,
  },
  appCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  appCardInactive: {
    opacity: 0.85,
  },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  appMeta: {
    flex: 1,
  },
  appName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  appCategory: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  habitsSection: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  habitsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
  },
  habitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  disabledHint: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 10,
  },
  aiCard: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  aiTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  aiTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  aiBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  aiBadgeActive: {
    backgroundColor: '#D1FAE5',
  },
  aiBadgeInactive: {
    backgroundColor: '#F1F5F9',
  },
  aiBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  aiBadgeTextActive: {
    color: '#047857',
  },
  aiBadgeTextInactive: {
    color: '#64748B',
  },
  aiSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
    lineHeight: 18,
  },
  apiInput: {
    marginTop: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#0F172A',
  },
  aiButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  saveKeyButton: {
    flex: 1,
    backgroundColor: '#4F46E5',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  saveKeyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  clearKeyButton: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearKeyButtonText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyBox: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 14,
  },
});
