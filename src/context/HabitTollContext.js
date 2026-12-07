import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_APPS, HABITS } from '../data/mockData';
import { getLevelProgress, XP_PER_TOLL } from '../utils/levelSystem';

const STORAGE_KEY = '@habittoll_state_v1';
const CUSTOM_COLORS = ['#EC4899', '#14B8A6', '#6366F1', '#EA580C'];

const HabitTollContext = createContext(null);

function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayKey() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return getTodayKey(yesterday);
}

function createInitialAppConfig() {
  return DEFAULT_APPS.map(({ id, enabled, habitId }) => ({
    id,
    enabled,
    habitId,
  }));
}

export function HabitTollProvider({ children }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [appConfigs, setAppConfigs] = useState(createInitialAppConfig);
  const [customHabits, setCustomHabits] = useState([]);
  const [unlockDuration, setUnlockDuration] = useState(15);
  const [activeUnlocks, setActiveUnlocks] = useState({});
  const [history, setHistory] = useState([]);
  const [totalPaidTolls, setTotalPaidTolls] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastTollDate, setLastTollDate] = useState(null);
  const [emergencyLastUsedDate, setEmergencyLastUsedDate] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let isMounted = true;

    async function loadState() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);

          if (Array.isArray(parsed.appConfigs)) {
            const mergedConfigs = DEFAULT_APPS.map((defaultApp) => {
              const saved = parsed.appConfigs.find((item) => item.id === defaultApp.id);
              return saved
                ? {
                    id: defaultApp.id,
                    enabled: Boolean(saved.enabled),
                    habitId: saved.habitId || defaultApp.habitId,
                  }
                : {
                    id: defaultApp.id,
                    enabled: defaultApp.enabled,
                    habitId: defaultApp.habitId,
                  };
            });
            setAppConfigs(mergedConfigs);
          }

          if (Array.isArray(parsed.customHabits)) {
            setCustomHabits(parsed.customHabits);
          }

          if (typeof parsed.unlockDuration === 'number') {
            setUnlockDuration(parsed.unlockDuration);
          }

          if (parsed.activeUnlocks && typeof parsed.activeUnlocks === 'object') {
            setActiveUnlocks(parsed.activeUnlocks);
          }

          if (Array.isArray(parsed.history)) {
            setHistory(parsed.history);
          }

          if (typeof parsed.totalPaidTolls === 'number') {
            setTotalPaidTolls(Math.max(0, parsed.totalPaidTolls));
          } else if (Array.isArray(parsed.history)) {
            const migratedPaidCount = parsed.history.filter(
              (item) => item.method === 'photo'
            ).length;
            setTotalPaidTolls(migratedPaidCount);
          }

          if (typeof parsed.streak === 'number') {
            setStreak(parsed.streak);
          }

          if (typeof parsed.lastTollDate === 'string') {
            setLastTollDate(parsed.lastTollDate);
          }

          if (typeof parsed.emergencyLastUsedDate === 'string') {
            setEmergencyLastUsedDate(parsed.emergencyLastUsedDate);
          }
        }
      } catch (error) {
        console.warn('Erro ao carregar dados do AsyncStorage:', error);
      } finally {
        if (isMounted) {
          setIsLoaded(true);
        }
      }
    }

    loadState();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    async function saveState() {
      try {
        const payload = {
          appConfigs,
          customHabits,
          unlockDuration,
          activeUnlocks,
          history,
          totalPaidTolls,
          streak,
          lastTollDate,
          emergencyLastUsedDate,
        };
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (error) {
        console.warn('Erro ao salvar dados no AsyncStorage:', error);
      }
    }

    saveState();
  }, [
    isLoaded,
    appConfigs,
    customHabits,
    unlockDuration,
    activeUnlocks,
    history,
    totalPaidTolls,
    streak,
    lastTollDate,
    emergencyLastUsedDate,
  ]);

  const hasActiveUnlock = useMemo(() => {
    return Object.values(activeUnlocks).some((expiresAt) => expiresAt > now);
  }, [activeUnlocks, now]);

  useEffect(() => {
    if (!hasActiveUnlock) {
      return undefined;
    }

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [hasActiveUnlock]);

  const habits = useMemo(() => {
    return [...HABITS, ...customHabits];
  }, [customHabits]);

  const getHabit = (habitId) => {
    return habits.find((item) => item.id === habitId) || HABITS[0];
  };

  const apps = useMemo(() => {
    return DEFAULT_APPS.map((baseApp) => {
      const config = appConfigs.find((item) => item.id === baseApp.id);
      const enabled = config ? config.enabled : baseApp.enabled;
      const habitId = config ? config.habitId : baseApp.habitId;
      const habit = habits.find((item) => item.id === habitId) || HABITS[0];
      const expiresAt = activeUnlocks[baseApp.id] || 0;
      const remainingSeconds = Math.max(0, Math.ceil((expiresAt - now) / 1000));

      return {
        ...baseApp,
        enabled,
        habitId: habit.id,
        habit,
        isUnlocked: remainingSeconds > 0,
        remainingSeconds,
      };
    });
  }, [appConfigs, habits, activeUnlocks, now]);

  const todayKey = getTodayKey();
  const canUseEmergencyToday = emergencyLastUsedDate !== todayKey;

  const todayPaidCount = useMemo(() => {
    return history.filter((item) => {
      return item.method === 'photo' && getTodayKey(new Date(item.timestamp)) === todayKey;
    }).length;
  }, [history, todayKey]);

  const levelProgress = useMemo(() => {
    return getLevelProgress(totalPaidTolls);
  }, [totalPaidTolls]);

  const toggleAppEnabled = (appId) => {
    setAppConfigs((prev) =>
      prev.map((item) =>
        item.id === appId ? { ...item, enabled: !item.enabled } : item
      )
    );
  };

  const setAppHabit = (appId, habitId) => {
    setAppConfigs((prev) =>
      prev.map((item) =>
        item.id === appId ? { ...item, habitId } : item
      )
    );
  };

  const addCustomHabit = (rawTitle) => {
    const title = (rawTitle || '').trim();
    if (!title) {
      return null;
    }

    const shortLabel = title.length > 18 ? `${title.slice(0, 17).trim()}…` : title;
    const color = CUSTOM_COLORS[customHabits.length % CUSTOM_COLORS.length];

    const newHabit = {
      id: `custom-${Date.now()}`,
      title,
      shortLabel,
      promptAction: `comprove o desafio: ${title}`,
      proofHint: `Mostre na câmera: ${title}`,
      aiQuestion: `Esta imagem comprova o desafio/hábito "${title}"?`,
      icon: 'star',
      color,
      isCustom: true,
    };

    setCustomHabits((prev) => [...prev, newHabit]);
    return newHabit;
  };

  const removeCustomHabit = (habitId) => {
    setCustomHabits((prev) => prev.filter((item) => item.id !== habitId));
    setAppConfigs((prev) =>
      prev.map((item) =>
        item.habitId === habitId ? { ...item, habitId: HABITS[0].id } : item
      )
    );
  };

  const unlockAppWithRecord = (appId, method, photoUri = null) => {
    const targetApp = apps.find((item) => item.id === appId);
    if (!targetApp) {
      return null;
    }

    const currentTime = Date.now();
    const expiresAt = currentTime + unlockDuration * 60 * 1000;

    setNow(currentTime);
    setActiveUnlocks((prev) => ({
      ...prev,
      [appId]: expiresAt,
    }));

    const newEntry = {
      id: `${currentTime}-${appId}`,
      appId: targetApp.id,
      appName: targetApp.name,
      appIcon: targetApp.icon,
      appColor: targetApp.color,
      habitId: targetApp.habit.id,
      habitTitle: targetApp.habit.title,
      habitIcon: targetApp.habit.icon,
      habitColor: targetApp.habit.color,
      durationMinutes: unlockDuration,
      method,
      photoUri,
      timestamp: currentTime,
    };

    setHistory((prev) => [newEntry, ...prev]);

    if (method === 'photo') {
      const before = getLevelProgress(totalPaidTolls);
      const after = getLevelProgress(totalPaidTolls + 1);
      setTotalPaidTolls((prev) => prev + 1);

      const today = getTodayKey(new Date(currentTime));
      if (lastTollDate !== today) {
        const yesterday = getYesterdayKey();
        setStreak((prev) => (lastTollDate === yesterday ? prev + 1 : 1));
        setLastTollDate(today);
      }

      return {
        xpGained: XP_PER_TOLL,
        before,
        after,
        leveledUp: after.level > before.level,
      };
    } else if (method === 'emergency') {
      setEmergencyLastUsedDate(getTodayKey(new Date(currentTime)));
    }

    return null;
  };

  const payToll = (appId, photoUri = null) => {
    return unlockAppWithRecord(appId, 'photo', photoUri);
  };

  const useEmergencyUnlock = (appId) => {
    if (!canUseEmergencyToday) {
      return false;
    }
    unlockAppWithRecord(appId, 'emergency', null);
    return true;
  };

  const lockAppNow = (appId) => {
    setActiveUnlocks((prev) => {
      const updated = { ...prev };
      delete updated[appId];
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    setTotalPaidTolls(0);
    setStreak(0);
    setLastTollDate(null);
    setEmergencyLastUsedDate(null);
  };

  const effectiveApiKey = (process.env.EXPO_PUBLIC_GEMINI_API_KEY || '').trim();
  const hasAiConfigured = Boolean(effectiveApiKey);

  const value = {
    isLoaded,
    apps,
    habits,
    customHabits,
    getHabit,
    unlockDuration,
    setUnlockDuration,
    history,
    totalPaidTolls,
    levelProgress,
    streak,
    todayPaidCount,
    canUseEmergencyToday,
    effectiveApiKey,
    hasAiConfigured,
    toggleAppEnabled,
    setAppHabit,
    addCustomHabit,
    removeCustomHabit,
    payToll,
    useEmergencyUnlock,
    lockAppNow,
    clearHistory,
  };

  return (
    <HabitTollContext.Provider value={value}>
      {children}
    </HabitTollContext.Provider>
  );
}

export function useHabitToll() {
  const context = useContext(HabitTollContext);
  if (!context) {
    throw new Error('useHabitToll deve ser usado dentro de HabitTollProvider');
  }
  return context;
}
