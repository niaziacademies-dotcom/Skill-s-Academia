import { GameProgress } from './types';

const STORAGE_KEY = 'skills_academia_abc_adventure_v1';

export const DEFAULT_PROGRESS: GameProgress = {
  completedStages: [],
  completedBonuses: [],
  stars: {},
  totalScore: 0,
  soundEnabled: true,
  unlockAll: false,
};

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      completedStages: Array.isArray(parsed.completedStages) ? parsed.completedStages : [],
      completedBonuses: Array.isArray(parsed.completedBonuses) ? parsed.completedBonuses : [],
      stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {},
      totalScore: typeof parsed.totalScore === 'number' ? parsed.totalScore : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      unlockAll: typeof parsed.unlockAll === 'boolean' ? parsed.unlockAll : false,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function resetProgress(): GameProgress {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_PROGRESS };
}
