export type HeroPose =
  | 'idle'
  | 'jumping'
  | 'catching'
  | 'running'
  | 'waving'
  | 'celebrating'
  | 'trophy'
  | 'oops';

export type StageTheme =
  | 'garden'
  | 'sky'
  | 'meadow'
  | 'beach'
  | 'jungle'
  | 'sea'
  | 'vineyard'
  | 'farm'
  | 'parlor'
  | 'kitchen'
  | 'night'
  | 'ice'
  | 'royal'
  | 'safari'
  | 'rain'
  | 'road'
  | 'music'
  | 'playroom';

export interface StageConfig {
  index: number;
  letter: string;
  lower: string;
  word: string;
  urdu: string;
  phonics: string;
  phonicsSpeak: string;
  title: string;
  sentence: string;
  instruction: string;
  emoji: string;
  theme: StageTheme;
  color: string;
  accent: string;
  target: number;
}

export interface BonusConfig {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
  emoji: string;
  color: string;
}

export interface GameProgress {
  completedStages: string[]; // ['A', 'B', ...]
  completedBonuses: number[]; // [1, 2, ...]
  stars: Record<string, number>; // { A: 3, ... }
  totalScore: number;
  soundEnabled: boolean;
  unlockAll: boolean;
}

export interface MiniGameProps {
  stage: StageConfig;
  onScore: (points: number) => void;
  onCorrect: (msg?: string) => void;
  onWrong: (msg?: string) => void;
  onComplete: () => void;
  onPoseChange: (pose: HeroPose) => void;
  onProgress: (current: number, target: number) => void;
}
