export const HABITS = [
  {
    id: 'water',
    title: "Beber 1 copo d'água",
    shortLabel: 'Água',
    promptAction: "mostre um copo d'água vazio",
    proofHint: "Aponte a câmera para o copo d'água",
    aiQuestion: "Há um copo, caneca ou garrafa de água visível nesta imagem?",
    icon: 'water',
    color: '#0EA5E9',
  },
  {
    id: 'reading',
    title: 'Ler 5 páginas de um livro',
    shortLabel: 'Leitura',
    promptAction: 'mostre um livro físico aberto',
    proofHint: 'Aponte a câmera para o livro aberto',
    aiQuestion: 'Há um livro físico, caderno ou material de leitura aberto nesta imagem?',
    icon: 'book',
    color: '#8B5CF6',
  },
  {
    id: 'stretch',
    title: 'Alongar por 2 minutos',
    shortLabel: 'Alongar',
    promptAction: 'mostre que você levantou e se alongou',
    proofHint: 'Tire uma foto do espaço onde você se alongou',
    aiQuestion:
      'Esta imagem mostra uma pessoa se alongando/exercitando ou um espaço preparado para alongamento/atividade física?',
    icon: 'body',
    color: '#10B981',
  },
  {
    id: 'organize',
    title: 'Arrumar a cama ou mesa',
    shortLabel: 'Organizar',
    promptAction: 'mostre sua cama ou mesa organizada',
    proofHint: 'Aponte a câmera para o ambiente organizado',
    aiQuestion: 'Esta imagem mostra uma cama arrumada ou uma mesa/ambiente organizado?',
    icon: 'sparkles',
    color: '#F59E0B',
  },
];

export const DEFAULT_APPS = [
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'Redes Sociais',
    icon: 'logo-instagram',
    color: '#E1306C',
    enabled: true,
    habitId: 'water',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    category: 'Vídeos Curtos',
    icon: 'logo-tiktok',
    color: '#111827',
    enabled: true,
    habitId: 'reading',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'Vídeos',
    icon: 'logo-youtube',
    color: '#EF4444',
    enabled: false,
    habitId: 'stretch',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    category: 'Redes Sociais',
    icon: 'logo-twitter',
    color: '#0F172A',
    enabled: false,
    habitId: 'organize',
  },
];

export const UNLOCK_DURATIONS = [5, 15, 30];

export function getHabitById(habitId) {
  return HABITS.find((habit) => habit.id === habitId) || HABITS[0];
}
