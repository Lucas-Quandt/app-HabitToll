import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function LevelProgressCard({
  levelProgress,
  previousProgress = null,
  xpGained = 0,
  leveledUp = false,
  compact = false,
}) {
  const initialFill = previousProgress ? previousProgress.progress : levelProgress.progress;
  const barAnim = useRef(new Animated.Value(initialFill)).current;
  const badgeScale = useRef(new Animated.Value(leveledUp ? 0.8 : 1)).current;
  const prevLevelRef = useRef(levelProgress.level);
  const [displayedProgress, setDisplayedProgress] = useState(
    leveledUp && previousProgress ? previousProgress : levelProgress
  );
  const [showLevelUpBanner, setShowLevelUpBanner] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    if (previousProgress && leveledUp) {
      setDisplayedProgress(previousProgress);
      setShowLevelUpBanner(false);
      barAnim.setValue(previousProgress.progress);
      badgeScale.setValue(0.8);

      const animation = Animated.sequence([
        Animated.delay(180),
        Animated.timing(barAnim, {
          toValue: 1,
          duration: 550,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.delay(220),
      ]);

      animation.start(({ finished }) => {
        if (!finished || isCancelled) {
          return;
        }
        setDisplayedProgress(levelProgress);
        setShowLevelUpBanner(true);
        barAnim.setValue(0);

        Animated.parallel([
          Animated.timing(barAnim, {
            toValue: levelProgress.progress,
            duration: 380,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }),
          Animated.spring(badgeScale, {
            toValue: 1,
            friction: 5,
            tension: 90,
            useNativeDriver: true,
          }),
        ]).start();
      });

      return () => {
        isCancelled = true;
        animation.stop();
      };
    }

    setDisplayedProgress(levelProgress);
    setShowLevelUpBanner(false);

    if (previousProgress) {
      barAnim.setValue(previousProgress.progress);
      const animation = Animated.sequence([
        Animated.delay(180),
        Animated.timing(barAnim, {
          toValue: levelProgress.progress,
          duration: 620,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
      ]);
      animation.start();

      return () => {
        isCancelled = true;
        animation.stop();
      };
    }

    if (levelProgress.level !== prevLevelRef.current) {
      barAnim.setValue(0);
    }
    prevLevelRef.current = levelProgress.level;

    const animation = Animated.timing(barAnim, {
      toValue: levelProgress.progress,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();

    return () => {
      isCancelled = true;
      animation.stop();
    };
  }, [levelProgress, previousProgress, leveledUp, barAnim, badgeScale]);

  const activeData = displayedProgress || levelProgress;
  const accentColor = activeData.rankColor || '#10B981';
  const fillWidth = barAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  const remainingText =
    activeData.remainingTolls === 1
      ? `Falta 1 pedágio para o Nível ${activeData.level + 1}`
      : `Faltam ${activeData.remainingTolls} pedágios para o Nível ${activeData.level + 1}`;

  return (
    <View
      style={[
        styles.card,
        compact && styles.cardCompact,
        showLevelUpBanner && { borderColor: `${accentColor}88`, backgroundColor: '#FFFDF5' },
      ]}
    >
      {showLevelUpBanner ? (
        <Animated.View
          style={[
            styles.levelUpBanner,
            { backgroundColor: `${accentColor}18`, transform: [{ scale: badgeScale }] },
          ]}
        >
          <Ionicons name="sparkles" size={14} color={accentColor} />
          <Text style={[styles.levelUpText, { color: accentColor }]}>
            SUBIU PARA O NÍVEL {levelProgress.level}!
          </Text>
        </Animated.View>
      ) : null}

      <View style={styles.topRow}>
        <View style={styles.levelIdentity}>
          <View
            style={[
              styles.levelIconBox,
              { backgroundColor: `${accentColor}1A` },
            ]}
          >
            <Ionicons name={activeData.rankIcon} size={20} color={accentColor} />
          </View>
          <View style={styles.titleBox}>
            <View style={styles.levelLine}>
              <Text style={styles.levelText}>Nível {activeData.level}</Text>
              <View
                style={[
                  styles.rankPill,
                  { backgroundColor: `${accentColor}16` },
                ]}
              >
                <Text
                  style={[styles.rankPillText, { color: accentColor }]}
                  numberOfLines={1}
                >
                  {activeData.rankTitle}
                </Text>
              </View>
            </View>
            <Text style={styles.totalXpText}>
              {activeData.totalXp} XP total • {activeData.totalPaidTolls}{' '}
              {activeData.totalPaidTolls === 1 ? 'pedágio pago' : 'pedágios pagos'}
            </Text>
          </View>
        </View>

        {xpGained > 0 ? (
          <View style={styles.xpGainPill}>
            <Ionicons name="arrow-up" size={12} color="#047857" />
            <Text style={styles.xpGainText}>+{xpGained} XP</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              width: fillWidth,
              backgroundColor: accentColor,
            },
          ]}
        />
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.remainingText} numberOfLines={1}>
          {remainingText}
        </Text>
        <Text style={styles.counterText}>
          {activeData.tollsInCurrentLevel}/{activeData.tollsForNextLevel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  cardCompact: {
    backgroundColor: '#F8FAFC',
    padding: 14,
    marginBottom: 16,
  },
  levelUpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    marginBottom: 12,
  },
  levelUpText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  levelIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  titleBox: {
    flex: 1,
  },
  levelLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  levelText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  rankPill: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 999,
    maxWidth: 150,
  },
  rankPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  totalXpText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  xpGainPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#D1FAE5',
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 999,
  },
  xpGainText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#047857',
  },
  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 8,
  },
  remainingText: {
    flex: 1,
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  counterText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
  },
});
