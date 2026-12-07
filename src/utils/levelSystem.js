export const XP_PER_TOLL = 25;

const RANK_TIERS = [
  { minLevel: 10, title: 'Lenda do HabitToll', icon: 'trophy', color: '#EAB308' },
  { minLevel: 8, title: 'Estrategista Zen', icon: 'diamond', color: '#EC4899' },
  { minLevel: 6, title: 'Imparável', icon: 'flame', color: '#F97316' },
  { minLevel: 5, title: 'Mestre dos Hábitos', icon: 'ribbon', color: '#F59E0B' },
  { minLevel: 4, title: 'Guardião do Tempo', icon: 'flash', color: '#8B5CF6' },
  { minLevel: 3, title: 'Disciplinado', icon: 'shield-checkmark', color: '#6366F1' },
  { minLevel: 2, title: 'Aprendiz do Foco', icon: 'compass', color: '#0EA5E9' },
  { minLevel: 1, title: 'Iniciante', icon: 'leaf', color: '#10B981' },
];

export function getTollsRequiredForLevel(level) {
  return Math.min(2 + Math.max(1, level), 10);
}

export function getRankForLevel(level) {
  return (
    RANK_TIERS.find((tier) => level >= tier.minLevel) ||
    RANK_TIERS[RANK_TIERS.length - 1]
  );
}

export function getLevelProgress(totalPaidTolls = 0) {
  const safeTolls = Math.max(0, Math.floor(Number(totalPaidTolls) || 0));
  let level = 1;
  let tollsInCurrentLevel = safeTolls;
  let tollsForNextLevel = getTollsRequiredForLevel(level);

  while (tollsInCurrentLevel >= tollsForNextLevel) {
    tollsInCurrentLevel -= tollsForNextLevel;
    level += 1;
    tollsForNextLevel = getTollsRequiredForLevel(level);
  }

  const rank = getRankForLevel(level);
  const progress = tollsForNextLevel > 0 ? tollsInCurrentLevel / tollsForNextLevel : 0;
  const remainingTolls = tollsForNextLevel - tollsInCurrentLevel;

  return {
    level,
    rankTitle: rank.title,
    rankIcon: rank.icon,
    rankColor: rank.color,
    totalPaidTolls: safeTolls,
    totalXp: safeTolls * XP_PER_TOLL,
    currentLevelXp: tollsInCurrentLevel * XP_PER_TOLL,
    nextLevelXp: tollsForNextLevel * XP_PER_TOLL,
    tollsInCurrentLevel,
    tollsForNextLevel,
    remainingTolls,
    progress,
  };
}
