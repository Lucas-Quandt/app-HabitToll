import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function formatRemainingTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function AppTollCard({
  app,
  unlockDuration,
  onPressOpen,
  onPressLockNow,
}) {
  const isUnlocked = app.isUnlocked;

  return (
    <View style={[styles.card, isUnlocked && styles.cardUnlocked]}>
      <View style={styles.topRow}>
        <View style={[styles.appIconBox, { backgroundColor: `${app.color}16` }]}>
          <Ionicons name={app.icon} size={24} color={app.color} />
        </View>

        <View style={styles.info}>
          <Text style={styles.appName}>{app.name}</Text>
          <View style={styles.habitRow}>
            <Ionicons name={app.habit.icon} size={13} color={app.habit.color} />
            <Text style={styles.habitText} numberOfLines={1}>
              Pedágio: {app.habit.title}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.statusPill,
            isUnlocked ? styles.statusUnlocked : styles.statusLocked,
          ]}
        >
          <Ionicons
            name={isUnlocked ? 'lock-open' : 'lock-closed'}
            size={12}
            color={isUnlocked ? '#047857' : '#4338CA'}
          />
          <Text
            style={[
              styles.statusText,
              isUnlocked ? styles.statusTextUnlocked : styles.statusTextLocked,
            ]}
          >
            {isUnlocked ? formatRemainingTime(app.remainingSeconds) : 'Bloqueado'}
          </Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        {isUnlocked ? (
          <>
            <View style={styles.unlockedBanner}>
              <Ionicons name="checkmark-circle" size={16} color="#059669" />
              <Text style={styles.unlockedBannerText}>
                Liberado! Aproveite com consciência.
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.lockNowButton}
              onPress={() => onPressLockNow(app.id)}
            >
              <Ionicons name="lock-closed-outline" size={15} color="#475569" />
              <Text style={styles.lockNowText}>Bloquear</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.payButton}
            onPress={() => onPressOpen(app)}
          >
            <Ionicons name="camera-outline" size={18} color="#FFFFFF" />
            <Text style={styles.payButtonText}>
              Tentar abrir ({unlockDuration} min)
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  cardUnlocked: {
    borderColor: '#A7F3D0',
    backgroundColor: '#F0FDF4',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appIconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  appName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  habitText: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 999,
  },
  statusLocked: {
    backgroundColor: '#EEF2FF',
  },
  statusUnlocked: {
    backgroundColor: '#D1FAE5',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusTextLocked: {
    color: '#4338CA',
  },
  statusTextUnlocked: {
    color: '#047857',
  },
  actionsRow: {
    marginTop: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  payButton: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  unlockedBanner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  unlockedBannerText: {
    fontSize: 12,
    color: '#047857',
    fontWeight: '600',
    flex: 1,
  },
  lockNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  lockNowText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
});
