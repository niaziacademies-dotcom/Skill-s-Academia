import React, { useCallback, useEffect, useRef, useState } from 'react';
import { STAGES } from './data/stages';
import { GameProgress, HeroPose, MiniGameProps, StageConfig } from './types';
import { loadProgress, resetProgress, saveProgress } from './storage';
import {
  playClick,
  playDing,
  playFanfare,
  playOops,
  setSoundEnabled,
  speak,
  speakStageLesson,
  stopSpeaking,
} from './audio';
import { HomeScreen } from './components/HomeScreen';
import { StageBackground } from './components/StageBackground';
import {
  CelebrationScreen,
  FeedbackBanner,
  GameOverScreen,
  StageIntroCard,
  StageTopBar,
} from './components/StageHud';
import { SkillFulBoy } from './components/SkillFulBoy';
import {
  GameA, GameB, GameC, GameD, GameE, GameF, GameG, GameH, GameI, GameJ, GameK, GameL, GameM,
} from './components/games/Part1GamesAM';
import {
  GameN, GameO, GameP, GameQ, GameR, GameS, GameT, GameU, GameV, GameW, GameX, GameY, GameZ,
} from './components/games/Part1GamesNZ';
import { BonusZone } from './components/games/BonusZone';

type AppView = 'home' | 'intro' | 'playing' | 'celebration' | 'gameover' | 'bonus';

const GAME_COMPONENTS: Record<string, React.FC<MiniGameProps>> = {
  A: GameA, B: GameB, C: GameC, D: GameD, E: GameE, F: GameF, G: GameG, H: GameH, I: GameI,
  J: GameJ, K: GameK, L: GameL, M: GameM, N: GameN, O: GameO, P: GameP, Q: GameQ, R: GameR,
  S: GameS, T: GameT, U: GameU, V: GameV, W: GameW, X: GameX, Y: GameY, Z: GameZ,
};

export default function App() {
  const [progress, setProgress] = useState<GameProgress>(() => {
    const p = loadProgress();
    setSoundEnabled(p.soundEnabled);
    return p;
  });

  const [view, setView] = useState<AppView>('home');
  const [activeStage, setActiveStage] = useState<StageConfig>(STAGES[0]);
  const [stageScore, setStageScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [heroPose, setHeroPose] = useState<HeroPose>('idle');
  const [progressInfo, setProgressInfo] = useState({ current: 0, target: 1 });
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);
  const [runKey, setRunKey] = useState(1);

  const feedbackTimer = useRef<number | null>(null);
  const poseTimer = useRef<number | null>(null);

  useEffect(() => {
    setSoundEnabled(progress.soundEnabled);
    saveProgress(progress);
  }, [progress]);

  const showFeedback = useCallback((text: string, kind: 'good' | 'bad') => {
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    setFeedback({ text, kind });
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 1050);
  }, []);

  const setTempPose = useCallback((pose: HeroPose) => {
    if (poseTimer.current) window.clearTimeout(poseTimer.current);
    setHeroPose(pose);
    poseTimer.current = window.setTimeout(() => setHeroPose('idle'), 700);
  }, []);

  const speakCurrentStage = useCallback(
    (st: StageConfig) => {
      speakStageLesson(st.letter, st.phonicsSpeak, st.word, st.sentence);
    },
    []
  );

  const openStage = useCallback(
    (stage: StageConfig) => {
      playClick();
      stopSpeaking();
      setActiveStage(stage);
      setStageScore(0);
      setHearts(3);
      setHeroPose('waving');
      setProgressInfo({ current: 0, target: stage.target });
      setFeedback(null);
      setView('intro');
      window.setTimeout(() => speakCurrentStage(stage), 200);
    },
    [speakCurrentStage]
  );

  const startActiveStage = useCallback(() => {
    playClick();
    setStageScore(0);
    setHearts(3);
    setHeroPose('idle');
    setFeedback(null);
    setRunKey((k) => k + 1);
    setView('playing');
  }, []);

  const handleGoHome = useCallback(() => {
    playClick();
    stopSpeaking();
    setFeedback(null);
    setView('home');
  }, []);

  const handlePlayNext = useCallback(() => {
    const nextIdx = STAGES.findIndex((s) => !progress.completedStages.includes(s.letter));
    openStage(STAGES[nextIdx >= 0 ? nextIdx : 0]);
  }, [openStage, progress.completedStages]);

  const handleCorrect = useCallback(
    (msg = 'Super!') => {
      playDing();
      showFeedback(msg, 'good');
      speak(msg, 0.96, 1.16);
    },
    [showFeedback]
  );

  const handleWrong = useCallback(
    (msg = 'Try Again!') => {
      playOops();
      showFeedback(msg, 'bad');
      speak('Try Again!', 0.92, 1.0);
      setHearts((h) => {
        const next = Math.max(0, h - 1);
        if (next === 0) {
          window.setTimeout(() => {
            stopSpeaking();
            setView('gameover');
          }, 550);
        }
        return next;
      });
    },
    [showFeedback]
  );

  const handleScore = useCallback((points: number) => {
    setStageScore((s) => s + points);
  }, []);

  const handleStageProgress = useCallback((current: number, target: number) => {
    setProgressInfo({ current, target });
  }, []);

  const handleStageComplete = useCallback(() => {
    playFanfare();
    const earnedStars = Math.max(1, Math.min(3, hearts));
    const isZ = activeStage.letter === 'Z';
    speak(
      isZ
        ? 'Great Job! You finished all A to Z letters! You are a Superstar!'
        : `Great Job! ${activeStage.letter} for ${activeStage.word}!`,
      0.9,
      1.12
    );

    setProgress((prev) => {
      const completed = prev.completedStages.includes(activeStage.letter)
        ? prev.completedStages
        : [...prev.completedStages, activeStage.letter];
      const bestStars = Math.max(prev.stars[activeStage.letter] || 0, earnedStars);
      return {
        ...prev,
        completedStages: completed,
        stars: { ...prev.stars, [activeStage.letter]: bestStars },
        totalScore: prev.totalScore + stageScore + 50,
      };
    });

    setHeroPose(isZ ? 'trophy' : 'celebrating');
    setFeedback(null);
    setView('celebration');
  }, [activeStage, hearts, stageScore]);

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      setSoundEnabled(next);
      if (!next) stopSpeaking();
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const handleToggleUnlockAll = useCallback(() => {
    playClick();
    setProgress((prev) => ({ ...prev, unlockAll: !prev.unlockAll }));
  }, []);

  const handleResetProgress = useCallback(() => {
    playClick();
    stopSpeaking();
    const fresh = resetProgress();
    setSoundEnabled(fresh.soundEnabled);
    setProgress(fresh);
  }, []);

  const handleCompleteBonus = useCallback((bonusId: number) => {
    setProgress((prev) => {
      const already = prev.completedBonuses.includes(bonusId);
      return {
        ...prev,
        completedBonuses: already ? prev.completedBonuses : [...prev.completedBonuses, bonusId],
        totalScore: prev.totalScore + 40,
      };
    });
  }, []);

  if (view === 'home') {
    return (
      <HomeScreen
        progress={progress}
        onPlayNext={handlePlayNext}
        onSelectStage={openStage}
        onOpenBonus={() => {
          playClick();
          stopSpeaking();
          setView('bonus');
        }}
        onToggleSound={handleToggleSound}
        onToggleUnlockAll={handleToggleUnlockAll}
        onResetProgress={handleResetProgress}
      />
    );
  }

  if (view === 'bonus') {
    return (
      <BonusZone
        progress={progress}
        onCompleteBonus={handleCompleteBonus}
        onHome={handleGoHome}
      />
    );
  }

  const ActiveGameComponent = GAME_COMPONENTS[activeStage.letter] || GameA;
  const hasNextStage = activeStage.index < STAGES.length - 1;

  return (
    <StageBackground theme={activeStage.theme}>
      <StageTopBar
        letter={`${activeStage.letter} ${activeStage.lower}`}
        word={activeStage.word}
        score={stageScore}
        hearts={hearts}
        progressCurrent={view === 'playing' ? progressInfo.current : undefined}
        progressTarget={view === 'playing' ? progressInfo.target : undefined}
        soundEnabled={progress.soundEnabled}
        onSpeak={() => speakCurrentStage(activeStage)}
        onHome={handleGoHome}
        onToggleSound={handleToggleSound}
      />

      <FeedbackBanner text={feedback?.text || ''} kind={feedback?.kind || 'good'} />

      {view === 'intro' && (
        <StageIntroCard
          stage={activeStage}
          onStart={startActiveStage}
          onSpeak={() => speakCurrentStage(activeStage)}
        />
      )}

      {view === 'playing' && (
        <div className="flex-1 flex flex-col relative pb-4">
          <ActiveGameComponent
            key={`${activeStage.letter}-${runKey}`}
            stage={activeStage}
            onScore={handleScore}
            onCorrect={handleCorrect}
            onWrong={handleWrong}
            onComplete={handleStageComplete}
            onPoseChange={setTempPose}
            onProgress={handleStageProgress}
          />

          {/* Consistent SkillFul Boy cheering corner companion on larger screens */}
          <div className="hidden lg:block fixed bottom-3 left-4 z-20 pointer-events-none">
            <SkillFulBoy pose={heroPose} size={110} />
          </div>
          {/* Small badge on mobile so SkillFul Boy is present in every stage */}
          <div className="lg:hidden flex items-center justify-center gap-2 mt-1">
            <SkillFulBoy pose={heroPose} size={62} />
            <span className="font-display font-bold text-sm bg-white/85 px-3 py-1 rounded-2xl text-indigo-900 shadow-sm">
              {activeStage.letter} for {activeStage.word} — {activeStage.urdu}
            </span>
          </div>
        </div>
      )}

      {view === 'celebration' && (
        <CelebrationScreen
          title={activeStage.letter === 'Z' ? 'ABC SUPERSTAR!' : 'Great Job!'}
          subtitle={
            activeStage.letter === 'Z'
              ? 'You finished all 26 letters from A to Z!'
              : `${activeStage.letter} for ${activeStage.word} (${activeStage.urdu}) Complete!`
          }
          stars={Math.max(1, Math.min(3, hearts))}
          score={stageScore + 50}
          isFinalZ={activeStage.letter === 'Z'}
          hasNext={hasNextStage}
          onNext={() => openStage(STAGES[activeStage.index + 1])}
          onReplay={startActiveStage}
          onHome={handleGoHome}
        />
      )}

      {view === 'gameover' && (
        <GameOverScreen onReplay={startActiveStage} onHome={handleGoHome} />
      )}
    </StageBackground>
  );
}
