import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHabitToll } from '../context/HabitTollContext';
import AppTollCard from '../components/AppTollCard';
import LevelProgressCard from '../components/LevelProgressCard';
import StatBadge from '../components/StatBadge';

const FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'locked', label: 'Bloqueados' },
  { key: 'unlocked', label: 'Liberados' },
];

export default function HomeScreen({ navigation }) {
  const {
    apps,
    unlockDuration,
    levelProgress,
    streak,
    todayPaidCount,
    canUseEmergencyToday,
    lockAppNow,
  } = useHabitToll();

  const [filter, setFilter] = useState('all');

  const enabledApps = useMemo(() => {
    return apps.filter((app) => app.enabled);
  }, [apps]);

  const filteredApps = useMemo(() => {
    if (filter === 'locked') {
      return enabledApps.filter((app) => !app.isUnlocked);
    }
    if (filter === 'unlocked') {
      return enabledApps.filter((app) => app.isUnlocked);
    }
    return enabledApps;
  }, [enabledApps, filter]);

  const handleOpenApp = (app) => {
    navigation.navigate('TollChallenge', {
      appId: app.id,
      appName: app.name,
      habitId: app.habit.id,
    });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredApps}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <View style={styles.heroBanner}>
              <View style={styles.heroTextBox}>
                <Text style={styles.heroEyebrow}>HABITTOLL</Text>
                <Text style={styles.heroTitle}>
                  Pague o pedágio antes de rolar o feed
                </Text>
                <Text style={styles.heroSubtitle}>
                  Transforme impulso em micro-hábitos saudáveis todos os dias.
                </Text>
              </View>
              <View style={styles.heroIconCircle}>
                <Ionicons name="shield-checkmark" size={28} color="#10B981" />
              </View>
            </View>

            <LevelProgressCard levelProgress={levelProgress} />

            <View style={styles.statsRow}>
              <StatBadge
                icon="flame"
                label="Sequência"
                value={`${streak}d`}
                accentColor="#F97316"
              />
              <StatBadge
                icon="checkmark-done"
                label="Pagos hoje"
                value={String(todayPaidCount)}
                accentColor="#10B981"
              />
              <StatBadge
                icon="flash"
                label="Emergência"
                value={canUseEmergencyToday ? '1 livre' : 'Usada'}
                accentColor={canUseEmergencyToday ? '#F59E0B' : '#94A3B8'}
              />
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Seus apps monitorados</Text>
              <Text style={styles.sectionCount}>
                {enabledApps.length} ativo(s)
              </Text>
            </View>

            <View style={styles.filterRow}>
              {FILTERS.map((item) => {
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
        renderItem={({ item }) => (
          <AppTollCard
            app={item}
            unlockDuration={unlockDuration}
            onPressOpen={handleOpenApp}
            onPressLockNow={lockAppNow}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconCircle}>
              <Ionicons
                name={enabledApps.length === 0 ? 'apps-outline' : 'funnel-outline'}
                size={30}
                color="#64748B"
              />
            </View>
            <Text style={styles.emptyTitle}>
              {enabledApps.length === 0
                ? 'Nenhum app bloqueado ainda'
                : 'Nenhum app neste filtro'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {enabledApps.length === 0
                ? 'Vá na aba Configurar para escolher quais aplicativos exigirão pedágio de hábito.'
                : 'Altere o filtro acima para visualizar seus outros aplicativos monitorados.'}
            </Text>
            {enabledApps.length === 0 ? (
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.emptyButton}
                onPress={() => navigation.navigate('Configurar')}
              >
                <Ionicons name="settings-outline" size={16} color="#FFFFFF" />
                <Text style={styles.emptyButtonText}>Configurar apps</Text>
              </TouchableOpacity>
            ) : null}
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
  heroBanner: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heroTextBox: {
    flex: 1,
    paddingRight: 12,
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#34D399',
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 24,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#CBD5E1',
    marginTop: 6,
    lineHeight: 18,
  },
  heroIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  sectionHeader: {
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
  sectionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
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
  emptyButton: {
    marginTop: 16,
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
