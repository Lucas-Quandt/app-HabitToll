import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHabitToll } from '../context/HabitTollContext';
import LevelProgressCard from '../components/LevelProgressCard';
import StatBadge from '../components/StatBadge';

const HISTORY_FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'photo', label: 'Pedágio pago' },
  { key: 'emergency', label: 'Emergência' },
];

function formatDateTime(timestamp) {
  const date = new Date(timestamp);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month} às ${hours}:${minutes}`;
}

export default function HistoryScreen() {
  const { history, levelProgress, streak, clearHistory } = useHabitToll();
  const [filter, setFilter] = useState('all');

  const paidEntries = useMemo(() => {
    return history.filter((item) => item.method === 'photo');
  }, [history]);

  const totalMinutesConverted = useMemo(() => {
    return paidEntries.reduce((sum, item) => sum + (item.durationMinutes || 0), 0);
  }, [paidEntries]);

  const filteredHistory = useMemo(() => {
    if (filter === 'all') {
      return history;
    }
    return history.filter((item) => item.method === filter);
  }, [history, filter]);

  const handleClear = () => {
    Alert.alert(
      'Limpar histórico?',
      'Isso apagará os registros salvos e reiniciará a sequência e o nível atual.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Limpar', style: 'destructive', onPress: clearHistory },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredHistory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <LevelProgressCard levelProgress={levelProgress} />

            <View style={styles.statsRow}>
              <StatBadge
                icon="flame"
                label="Sequência"
                value={`${streak}d`}
                accentColor="#F97316"
              />
              <StatBadge
                icon="trophy"
                label="Hábitos"
                value={String(paidEntries.length)}
                accentColor="#10B981"
              />
              <StatBadge
                icon="time"
                label="Convertidos"
                value={`${totalMinutesConverted}m`}
                accentColor="#4F46E5"
              />
            </View>

            <View style={styles.titleRow}>
              <Text style={styles.sectionTitle}>Registro de desbloqueios</Text>
              {history.length > 0 ? (
                <TouchableOpacity activeOpacity={0.75} onPress={handleClear}>
                  <Text style={styles.clearLink}>Limpar</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.filterRow}>
              {HISTORY_FILTERS.map((item) => {
                const isActive = filter === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    activeOpacity={0.8}
                    onPress={() => setFilter(item.key)}
                    style={[
                      styles.filterChip,
                      isActive && styles.filterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        isActive && styles.filterChipTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const isEmergency = item.method === 'emergency';

          return (
            <View style={styles.historyCard}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: `${item.appColor || '#4F46E5'}16` },
                ]}
              >
                <Ionicons
                  name={item.appIcon || 'apps'}
                  size={22}
                  color={item.appColor || '#4F46E5'}
                />
              </View>

              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.appName}>{item.appName}</Text>
                  <Text style={styles.dateText}>
                    {formatDateTime(item.timestamp)}
                  </Text>
                </View>

                <Text style={styles.habitLine} numberOfLines={1}>
                  {isEmergency
                    ? 'Desbloqueio pelo Modo Emergência'
                    : `Hábito: ${item.habitTitle}`}
                </Text>

                <View style={styles.metaRow}>
                  <View
                    style={[
                      styles.methodPill,
                      isEmergency ? styles.emergencyPill : styles.photoPill,
                    ]}
                  >
                    <Ionicons
                      name={isEmergency ? 'flash' : 'checkmark-circle'}
                      size={12}
                      color={isEmergency ? '#B45309' : '#047857'}
                    />
                    <Text
                      style={[
                        styles.methodPillText,
                        isEmergency
                          ? styles.emergencyPillText
                          : styles.photoPillText,
                      ]}
                    >
                      {isEmergency ? 'Emergência' : 'Pedágio validado'}
                    </Text>
                  </View>

                  <Text style={styles.durationLabel}>
                    +{item.durationMinutes} min
                  </Text>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="calendar-outline" size={30} color="#64748B" />
            </View>
            <Text style={styles.emptyTitle}>Nenhum pedágio registrado ainda</Text>
            <Text style={styles.emptySubtitle}>
              Quando você pagar um pedágio ou usar o Modo Emergência, todo o seu
              histórico aparecerá aqui salvo no dispositivo.
            </Text>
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
    paddingBottom: 28,
  },
  headerBlock: {
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  clearLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EF4444',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardBody: {
    flex: 1,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  dateText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  habitLine: {
    fontSize: 13,
    color: '#475569',
    marginTop: 3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
  },
  methodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  photoPill: {
    backgroundColor: '#D1FAE5',
  },
  emergencyPill: {
    backgroundColor: '#FEF3C7',
  },
  methodPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  photoPillText: {
    color: '#047857',
  },
  emergencyPillText: {
    color: '#B45309',
  },
  durationLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    marginTop: 8,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
});
