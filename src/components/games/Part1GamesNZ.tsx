import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Volume2 } from 'lucide-react';
import { MiniGameProps } from '../../types';
import { playJump, playPop, playRoar, playSplash, playXylophoneNote } from '../../audio';
import { CatchGame } from './Part1GamesAM';

/* -------------------------------------------------------------------------- */
/* N - Nest Stars (Tap 5 twinkling stars to put in Bird's Nest)               */
/* -------------------------------------------------------------------------- */
export const GameN: React.FC<MiniGameProps> = ({ onCorrect, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 5;
  const starPositions = [
    { id: 0, left: 14, top: 18 },
    { id: 1, left: 32, top: 12 },
    { id: 2, left: 50, top: 22 },
    { id: 3, left: 68, top: 14 },
    { id: 4, left: 86, top: 20 },
  ];
  const [collected, setCollected] = useState<number[]>([]);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  const pickStar = (id: number) => {
    if (collected.includes(id)) return;
    playPop();
    const next = [...collected, id];
    setCollected(next);
    onProgress(next.length, goal);
    onScore(20);
    onCorrect(`Star ${next.length}!`);
    onPoseChange('jumping');
    if (next.length >= goal) window.setTimeout(onComplete, 600);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 w-full max-w-3xl mx-auto">
      <div className="mb-2 font-display font-bold text-lg bg-white/95 px-4 py-1.5 rounded-2xl shadow">
        ⭐ Stars in Nest: <span className="text-indigo-700 tabular-nums">{collected.length}/{goal}</span>
      </div>
      <div className="relative w-full h-[380px] sm:h-[420px] rounded-[2rem] border-4 border-indigo-200 shadow-2xl overflow-hidden bg-gradient-to-b from-slate-900 via-indigo-950 to-indigo-800">
        {starPositions.map((s) => {
          const got = collected.includes(s.id);
          return (
            !got && (
              <button
                key={s.id}
                onPointerDown={() => pickStar(s.id)}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-6xl animate-twinkle cursor-pointer hover:scale-125 active:scale-150 transition-transform drop-shadow-[0_0_16px_rgba(253,224,71,0.9)]"
                style={{ left: `${s.left}%`, top: `${s.top}%`, animationDelay: `${s.id * 0.25}s` }}
                aria-label="Collect star"
              >
                ⭐
              </button>
            )
          );
        })}

        {/* Bird Nest at Bottom */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
          <div className="flex items-center gap-1 -mb-3 z-10 min-h-[36px]">
            {collected.map((id) => (
              <span key={id} className="text-3xl animate-pop-in">⭐</span>
            ))}
          </div>
          <span className="text-8xl leading-none drop-shadow-lg">🪺</span>
          <span className="font-display font-bold text-yellow-100 text-sm mt-1">Bird&apos;s Nest</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* O - Octopus Arms (Tap 8 arms one by one to count 1 to 8)                   */
/* -------------------------------------------------------------------------- */
export const GameO: React.FC<MiniGameProps> = ({ onCorrect, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 8;
  const [tapped, setTapped] = useState<number[]>([]);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  const tapArm = (arm: number) => {
    if (tapped.includes(arm)) return;
    playPop();
    const next = [...tapped, arm];
    setTapped(next);
    onProgress(next.length, goal);
    onScore(15);
    onCorrect(`Arm ${next.length}!`);
    onPoseChange('jumping');
    if (next.length >= goal) window.setTimeout(onComplete, 600);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-2xl mx-auto">
      <div className="mb-3 font-display font-bold text-xl bg-white/95 px-5 py-1.5 rounded-2xl shadow">
        🐙 Counted: <span className="text-pink-600 tabular-nums">{tapped.length} / 8 Arms</span>
      </div>
      <div className="card-3d rounded-[2rem] w-full p-5 sm:p-7 bg-cyan-50/90 flex flex-col items-center">
        <span className="text-8xl mb-4 animate-float-slow drop-shadow-md">🐙</span>
        <div className="grid grid-cols-4 gap-3 w-full max-w-md">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((arm) => {
            const done = tapped.includes(arm);
            const orderNum = tapped.indexOf(arm) + 1;
            return (
              <button
                key={arm}
                onClick={() => tapArm(arm)}
                className={`btn-3d h-20 rounded-2xl font-display font-bold text-2xl flex flex-col items-center justify-center ${
                  done ? 'btn-3d-green' : 'btn-3d-pink'
                }`}
              >
                <span>{done ? `✓ ${orderNum}` : `Arm ${arm}`}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* P - Penguin Slide (Collect 5 snowflakes, avoid ice blocks)                 */
/* -------------------------------------------------------------------------- */
export const GameP: React.FC<MiniGameProps> = (props) => (
  <CatchGame
    {...props}
    goal={5}
    topBannerEmoji="❄️"
    catcherEmoji="🐧"
    catcherLabel="Penguin"
    goodRender={<span className="text-5xl drop-shadow">❄️</span>}
    badRender={<span className="text-4xl drop-shadow">🧊</span>}
  />
);

/* -------------------------------------------------------------------------- */
/* Q - Queen Crown (Find crown among 6 boxes, 3 chances)                      */
/* -------------------------------------------------------------------------- */
export const GameQ: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const [crownBox, setCrownBox] = useState(() => Math.floor(Math.random() * 6));
  const [opened, setOpened] = useState<number[]>([]);
  const [chances, setChances] = useState(3);
  const [won, setWon] = useState(false);

  useEffect(() => {
    onProgress(0, 1);
  }, [onProgress]);

  const pickBox = (i: number) => {
    if (won || opened.includes(i)) return;
    setOpened((prev) => [...prev, i]);
    if (i === crownBox) {
      playPop();
      setWon(true);
      onProgress(1, 1);
      onScore(60);
      onCorrect('Hurray! You found the Crown!');
      onPoseChange('jumping');
      window.setTimeout(onComplete, 700);
    } else {
      const rem = chances - 1;
      setChances(rem);
      onWrong(rem > 0 ? 'Not here! Try another box!' : 'Let us hide it again!');
      onPoseChange('oops');
      if (rem <= 0) {
        window.setTimeout(() => {
          setCrownBox(Math.floor(Math.random() * 6));
          setOpened([]);
          setChances(3);
        }, 900);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-2xl mx-auto">
      <div className="mb-3 font-display font-bold text-lg bg-white/95 px-5 py-2 rounded-2xl shadow">
        👸 Find the Crown! Chances left: <span className="text-purple-700 tabular-nums">{chances}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full card-3d rounded-[2rem] p-5 bg-purple-50/90">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const isOpen = opened.includes(i);
          const isCrown = i === crownBox;
          return (
            <button
              key={i}
              onClick={() => pickBox(i)}
              disabled={isOpen || won}
              className={`h-32 sm:h-36 rounded-3xl border-4 border-white shadow-md flex flex-col items-center justify-center transition-transform cursor-pointer active:scale-95 ${
                isOpen
                  ? isCrown
                    ? 'bg-amber-200 scale-105'
                    : 'bg-slate-200'
                  : 'bg-gradient-to-b from-purple-400 to-purple-700 hover:scale-105'
              }`}
            >
              <span className="text-5xl sm:text-6xl">
                {isOpen ? (isCrown ? '👑' : '💨') : '🎁'}
              </span>
              <span className={`font-display font-bold text-sm mt-1 ${isOpen ? 'text-slate-800' : 'text-white'}`}>
                {isOpen ? (isCrown ? 'CROWN!' : 'Empty') : `Box ${i + 1}`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* R - Rabbit Race (Tap fast to collect 5 carrots before Turtle wins)         */
/* -------------------------------------------------------------------------- */
export const GameR: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 5;
  const [rabbit, setRabbit] = useState(0); // 0..100
  const [turtle, setTurtle] = useState(0);
  const rabbitRef = useRef(0);
  const turtleRef = useRef(0);
  const doneRef = useRef(false);
  const carrots = Math.min(goal, Math.floor(rabbit / 20));

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (doneRef.current) return;
      const nx = turtleRef.current + 1.1;
      if (nx >= 98) {
        turtleRef.current = 0;
        setTurtle(0);
        onWrong('Turtle caught up! Tap fast!');
      } else {
        turtleRef.current = nx;
        setTurtle(nx);
      }
    }, 180);
    return () => window.clearInterval(t);
  }, [onWrong]);

  const hop = () => {
    if (doneRef.current) return;
    playJump();
    const next = Math.min(100, rabbitRef.current + 20);
    rabbitRef.current = next;
    setRabbit(next);
    const c = Math.min(goal, Math.floor(next / 20));
    onProgress(c, goal);
    onScore(18);
    onCorrect(`Hop! Carrot ${c}!`);
    onPoseChange('running');
    if (next >= 100 && !doneRef.current) {
      doneRef.current = true;
      window.setTimeout(onComplete, 500);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-3xl mx-auto">
      <div className="card-3d rounded-[2rem] w-full p-5 sm:p-7 bg-emerald-50/95 space-y-5">
        <div className="font-display font-bold text-xl text-center">
          🥕 Carrots: <span className="text-orange-600 tabular-nums">{carrots}/{goal}</span>
        </div>

        {/* Rabbit Lane */}
        <div className="relative h-16 rounded-full bg-emerald-200 border-4 border-white px-2 flex items-center justify-between overflow-hidden">
          {[20, 40, 60, 80, 96].map((mark, i) => (
            <span
              key={mark}
              className="absolute text-2xl transition-opacity"
              style={{ left: `${mark - 6}%`, opacity: i < carrots ? 0 : 1 }}
            >
              🥕
            </span>
          ))}
          <span
            className="absolute text-5xl transition-all duration-150 -translate-x-1/2"
            style={{ left: `${Math.max(8, Math.min(92, rabbit))}%` }}
          >
            🐰
          </span>
          <span className="ml-auto text-3xl">🏁</span>
        </div>

        {/* Turtle Lane */}
        <div className="relative h-16 rounded-full bg-amber-100 border-4 border-white px-2 flex items-center justify-between overflow-hidden">
          <span
            className="absolute text-4xl transition-all duration-150 -translate-x-1/2"
            style={{ left: `${Math.max(8, Math.min(92, turtle))}%` }}
          >
            🐢
          </span>
          <span className="ml-auto text-3xl">🏁</span>
        </div>

        <div className="text-center">
          <button onPointerDown={hop} className="btn-3d btn-3d-pink px-10 py-4 rounded-3xl font-display font-bold text-2xl">
            TAP TO HOP! 🐰
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* S - Sun Sort (Sun/Star -> Sun Box, Moon -> Moon Box)                       */
/* -------------------------------------------------------------------------- */
export const GameS: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const queue = [
    { id: 1, emoji: '☀️', label: 'Sun', group: 'sun' as const },
    { id: 2, emoji: '🌙', label: 'Moon', group: 'moon' as const },
    { id: 3, emoji: '⭐', label: 'Star', group: 'sun' as const },
    { id: 4, emoji: '🌙', label: 'Moon', group: 'moon' as const },
    { id: 5, emoji: '☀️', label: 'Sun', group: 'sun' as const },
    { id: 6, emoji: '⭐', label: 'Star', group: 'sun' as const },
  ];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    onProgress(0, queue.length);
  }, [onProgress, queue.length]);

  const current = queue[idx];

  const sortInto = (box: 'sun' | 'moon') => {
    if (!current) return;
    if (current.group === box) {
      playPop();
      const next = idx + 1;
      setIdx(next);
      onProgress(next, queue.length);
      onScore(20);
      onCorrect('Great Sorting!');
      onPoseChange('jumping');
      if (next >= queue.length) window.setTimeout(onComplete, 550);
    } else {
      onWrong(box === 'sun' ? 'Sun Box is for Sun & Star!' : 'Moon Box is for Moon!');
      onPoseChange('oops');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-2xl mx-auto">
      <div className="card-3d rounded-[2rem] w-full p-6 text-center bg-sky-50/95">
        <div className="font-display font-bold text-lg text-slate-600 mb-3">
          Sorted: <span className="text-amber-600 tabular-nums">{idx}/{queue.length}</span>
        </div>

        <div className="h-32 flex flex-col items-center justify-center mb-6">
          {current ? (
            <div className="animate-pop-in">
              <span className="text-8xl drop-shadow-md">{current.emoji}</span>
              <div className="font-display font-bold text-2xl text-slate-800 mt-1">{current.label}</div>
            </div>
          ) : (
            <span className="text-6xl">🎉</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => sortInto('sun')}
            className="btn-3d btn-3d-gold py-5 rounded-3xl flex flex-col items-center justify-center gap-1"
          >
            <span className="text-4xl">☀️ ⭐</span>
            <span className="font-display font-bold text-xl">Sun Box</span>
          </button>
          <button
            onClick={() => sortInto('moon')}
            className="btn-3d btn-3d-purple py-5 rounded-3xl flex flex-col items-center justify-center gap-1"
          >
            <span className="text-4xl">🌙</span>
            <span className="font-display font-bold text-xl">Moon Box</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* T - Tiger Roar (Listen & tap the Tiger that roars, 3 correct)              */
/* -------------------------------------------------------------------------- */
export const GameT: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 3;
  const [roaring, setRoaring] = useState<number>(0);
  const [round, setRound] = useState(0);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  const makeRoar = (idx?: number) => {
    const chosen = idx !== undefined ? idx : Math.floor(Math.random() * 3);
    setRoaring(chosen);
    playRoar();
  };

  useEffect(() => {
    const t = window.setTimeout(() => makeRoar(round % 3), 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const tapTiger = (idx: number) => {
    if (idx === roaring) {
      playPop();
      const nr = round + 1;
      setRound(nr);
      onProgress(nr, goal);
      onScore(25);
      onCorrect('ROAR! Super!');
      onPoseChange('jumping');
      if (nr >= goal) window.setTimeout(onComplete, 600);
    } else {
      onWrong('Listen again and watch ROAR!');
      onPoseChange('oops');
      playRoar();
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-3xl mx-auto">
      <div className="mb-3 flex items-center gap-3">
        <div className="font-display font-bold text-lg bg-white/95 px-4 py-1.5 rounded-2xl shadow">
          🐯 Correct: <span className="text-orange-600 tabular-nums">{round}/{goal}</span>
        </div>
        <button onClick={() => makeRoar(roaring)} className="btn-3d btn-3d-sky px-4 py-1.5 rounded-2xl font-display font-bold flex items-center gap-1.5">
          <Volume2 className="w-4 h-4" /> Hear Roar
        </button>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:gap-5 w-full card-3d rounded-[2rem] p-5 bg-amber-100/90">
        {[0, 1, 2].map((i) => {
          const isRoar = i === roaring;
          return (
            <button
              key={i}
              onClick={() => tapTiger(i)}
              className={`h-44 sm:h-52 rounded-3xl border-4 border-white shadow-md flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 ${
                isRoar ? 'bg-orange-200 animate-pulse-soft' : 'bg-white'
              }`}
            >
              {isRoar && (
                <span className="font-display font-bold text-xs sm:text-sm bg-rose-500 text-white px-2.5 py-0.5 rounded-full mb-1">
                  ROAR!
                </span>
              )}
              <span className={`text-6xl sm:text-7xl transition-transform ${isRoar ? 'scale-110' : ''}`}>🐯</span>
              <span className="font-display font-bold text-sm text-slate-700 mt-2">Tiger {i + 1}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* U - Umbrella Rain                                                          */
/* -------------------------------------------------------------------------- */
export const GameU: React.FC<MiniGameProps> = (props) => (
  <CatchGame
    {...props}
    goal={5}
    topBannerEmoji="☂️"
    catcherEmoji="☂️"
    catcherLabel="Umbrella"
    goodRender={<span className="text-5xl drop-shadow">💧</span>}
    badRender={<span className="text-5xl drop-shadow">⚡</span>}
  />
);

/* -------------------------------------------------------------------------- */
/* V - Van Drive (Left/Right lanes to School, collect 3 stars, avoid cones)   */
/* -------------------------------------------------------------------------- */
export const GameV: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 3;
  const [lane, setLane] = useState(1); // 0, 1, 2
  const [stars, setStars] = useState(0);
  const [hazard, setHazard] = useState<{ lane: number; y: number; star: boolean }>({ lane: 0, y: 10, star: true });
  const hazardRef = useRef<{ lane: number; y: number; star: boolean }>({ lane: 0, y: 10, star: true });
  const laneRef = useRef(1);
  const starsRef = useRef(0);
  const doneRef = useRef(false);

  laneRef.current = lane;

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (doneRef.current) return;
      const h = hazardRef.current;
      const ny = h.y + 4.2;
      if (ny >= 74 && ny <= 90 && h.lane === laneRef.current) {
        const nextHazard = { lane: Math.floor(Math.random() * 3), y: -6, star: Math.random() < 0.65 };
        hazardRef.current = nextHazard;
        setHazard(nextHazard);
        if (h.star) {
          starsRef.current += 1;
          setStars(starsRef.current);
          onProgress(starsRef.current, goal);
          onScore(25);
          onCorrect('Vroom! Star!');
          onPoseChange('jumping');
          if (starsRef.current >= goal && !doneRef.current) {
            doneRef.current = true;
            window.setTimeout(onComplete, 550);
          }
        } else {
          onWrong('Oops! Traffic cone!');
          onPoseChange('oops');
        }
        return;
      }
      const nextHazard = ny > 105
        ? { lane: Math.floor(Math.random() * 3), y: -6, star: Math.random() < 0.68 }
        : { ...h, y: ny };
      hazardRef.current = nextHazard;
      setHazard(nextHazard);
    }, 65);
    return () => window.clearInterval(t);
  }, [onComplete, onCorrect, onPoseChange, onProgress, onScore, onWrong]);

  const lanePct = (l: number) => (l === 0 ? 18 : l === 1 ? 50 : 82);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 w-full max-w-2xl mx-auto">
      <div className="mb-2 font-display font-bold text-lg bg-white/95 px-4 py-1.5 rounded-2xl shadow">
        🏫 Drive to School! Stars: <span className="text-emerald-600 tabular-nums">{stars}/{goal}</span>
      </div>
      <div className="relative w-full h-[360px] rounded-[2rem] border-4 border-white shadow-xl overflow-hidden bg-slate-700">
        {/* Lane dividers */}
        <div className="absolute inset-y-0 left-1/3 border-l-4 border-dashed border-amber-300/80" />
        <div className="absolute inset-y-0 left-2/3 border-l-4 border-dashed border-amber-300/80" />

        {/* Falling Star or Cone */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 text-5xl"
          style={{ left: `${lanePct(hazard.lane)}%`, top: `${hazard.y}%` }}
        >
          {hazard.star ? '⭐' : '🚧'}
        </div>

        {/* School Van */}
        <div
          className="absolute bottom-4 -translate-x-1/2 transition-[left] duration-150 text-6xl drop-shadow-lg"
          style={{ left: `${lanePct(lane)}%` }}
        >
          🚐
        </div>
      </div>

      <div className="mt-3 flex items-center gap-6">
        <button onClick={() => setLane((l) => Math.max(0, l - 1))} className="btn-3d btn-3d-green w-20 h-14 rounded-2xl flex items-center justify-center" aria-label="Steer Left">
          <ArrowLeft className="w-7 h-7" />
        </button>
        <button onClick={() => setLane((l) => Math.min(2, l + 1))} className="btn-3d btn-3d-green w-20 h-14 rounded-2xl flex items-center justify-center" aria-label="Steer Right">
          <ArrowRight className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* W - Whale Splash (Tap Whale when fish swims above to catch 5 fish)         */
/* -------------------------------------------------------------------------- */
export const GameW: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 5;
  const [fishX, setFishX] = useState(15);
  const [caught, setCaught] = useState(0);
  const [splashing, setSplashing] = useState(false);
  const dirRef = useRef(1);
  const doneRef = useRef(false);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (doneRef.current) return;
      setFishX((x) => {
        let nx = x + dirRef.current * 2.5;
        if (nx > 92) { nx = 92; dirRef.current = -1; }
        if (nx < 8) { nx = 8; dirRef.current = 1; }
        return nx;
      });
    }, 35);
    return () => window.clearInterval(t);
  }, []);

  const splash = () => {
    if (doneRef.current) return;
    playSplash();
    setSplashing(true);
    window.setTimeout(() => setSplashing(false), 320);
    if (fishX >= 34 && fishX <= 66) {
      const nc = caught + 1;
      setCaught(nc);
      onProgress(nc, goal);
      onScore(20);
      onCorrect('Big Splash! Super!');
      onPoseChange('jumping');
      if (nc >= goal) {
        doneRef.current = true;
        window.setTimeout(onComplete, 550);
      }
    } else {
      onWrong('Wait until the fish is above the Whale!');
      onPoseChange('oops');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-2xl mx-auto">
      <div className="mb-3 font-display font-bold text-lg bg-white/95 px-5 py-1.5 rounded-2xl shadow">
        🐋 Fish Caught: <span className="text-sky-700 tabular-nums">{caught}/{goal}</span>
      </div>
      <div className="relative w-full h-[320px] rounded-[2rem] border-4 border-white shadow-xl bg-gradient-to-b from-sky-300 via-cyan-500 to-blue-800 overflow-hidden">
        {/* Target Zone above Whale */}
        <div className="absolute top-6 left-[35%] right-[35%] h-24 rounded-3xl border-4 border-dashed border-white/60 bg-white/10" />
        {/* Swimming Fish */}
        <div className="absolute top-12 -translate-x-1/2 text-5xl" style={{ left: `${fishX}%` }}>
          🐟
        </div>
        {/* Water Splash */}
        {splashing && (
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 text-7xl animate-pop-in">💦</div>
        )}
        {/* Whale */}
        <button
          onPointerDown={splash}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 text-8xl cursor-pointer active:scale-110 transition-transform"
          aria-label="Tap Whale to splash"
        >
          🐋
        </button>
      </div>
      <button onPointerDown={splash} className="mt-3 btn-3d btn-3d-sky px-9 py-3.5 rounded-2xl font-display font-bold text-2xl">
        SPLASH! 💦
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* X - Xylophone (Tap Red, Yellow, Green, Blue in order)                      */
/* -------------------------------------------------------------------------- */
export const GameX: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const bars = [
    { name: 'Red', color: '#ef4444', height: 'h-48', note: 0 },
    { name: 'Yellow', color: '#facc15', height: 'h-40', note: 1 },
    { name: 'Green', color: '#22c55e', height: 'h-32', note: 2 },
    { name: 'Blue', color: '#3b82f6', height: 'h-24', note: 3 },
  ];
  const [step, setStep] = useState(0);

  useEffect(() => {
    onProgress(0, bars.length);
  }, [bars.length, onProgress]);

  const tapBar = (b: (typeof bars)[number], idx: number) => {
    playXylophoneNote(b.note);
    if (idx === step) {
      const next = step + 1;
      setStep(next);
      onProgress(next, bars.length);
      onScore(25);
      onCorrect(`♪ ${b.name}!`);
      onPoseChange('jumping');
      if (next >= bars.length) window.setTimeout(onComplete, 650);
    } else {
      onWrong(`Tap ${bars[step].name} bar!`);
      onPoseChange('oops');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-2xl mx-auto">
      <div className="card-3d rounded-[2rem] w-full p-6 text-center bg-amber-50/95">
        <div className="font-display font-bold text-xl mb-2">
          Play: Red → Yellow → Green → Blue
        </div>
        <div className="font-display font-bold text-lg text-indigo-700 mb-6">
          {step < bars.length ? `Tap next: ${bars[step].name}!` : 'Awesome Song! 🎵'}
        </div>

        <div className="flex items-end justify-center gap-4 sm:gap-6 h-52">
          {bars.map((b, idx) => {
            const done = idx < step;
            return (
              <button
                key={b.name}
                onPointerDown={() => tapBar(b, idx)}
                className={`w-16 sm:w-20 ${b.height} rounded-3xl border-4 border-white shadow-lg flex flex-col items-center justify-between py-3 text-white font-display font-bold transition-transform cursor-pointer active:scale-95 ${
                  idx === step ? 'ring-4 ring-slate-800 scale-105' : ''
                }`}
                style={{ backgroundColor: b.color }}
              >
                <span className="text-lg">{done ? '★' : idx + 1}</span>
                <span className="text-xs sm:text-sm drop-shadow">{b.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Y - Yo-Yo (Tap at right time to hit 5 targets)                             */
/* -------------------------------------------------------------------------- */
export const GameY: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 5;
  const [yoyoY, setYoyoY] = useState(20);
  const [hits, setHits] = useState(0);
  const dirRef = useRef(1);
  const doneRef = useRef(false);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (doneRef.current) return;
      setYoyoY((y) => {
        let ny = y + dirRef.current * 2.9;
        if (ny > 86) { ny = 86; dirRef.current = -1; }
        if (ny < 14) { ny = 14; dirRef.current = 1; }
        return ny;
      });
    }, 30);
    return () => window.clearInterval(t);
  }, []);

  const hit = () => {
    if (doneRef.current) return;
    if (yoyoY >= 38 && yoyoY <= 72) {
      playPop();
      const nh = hits + 1;
      setHits(nh);
      onProgress(nh, goal);
      onScore(20);
      onCorrect('Bullseye! Super!');
      onPoseChange('jumping');
      if (nh >= goal) {
        doneRef.current = true;
        window.setTimeout(onComplete, 550);
      }
    } else {
      onWrong('Tap when Yo-Yo hits the glowing ring!');
      onPoseChange('oops');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-xl mx-auto">
      <div className="mb-3 font-display font-bold text-lg bg-white/95 px-5 py-1.5 rounded-2xl shadow">
        🪀 Targets Hit: <span className="text-purple-700 tabular-nums">{hits}/{goal}</span>
      </div>
      <div className="relative w-full h-[330px] rounded-[2rem] border-4 border-white shadow-xl bg-gradient-to-b from-violet-100 to-pink-100 overflow-hidden">
        {/* Glowing Target Ring */}
        <div className="absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-4 border-dashed border-emerald-500 bg-emerald-300/35 flex items-center justify-center text-3xl">
          🎯
        </div>
        {/* String */}
        <div className="absolute left-1/2 -translate-x-1/2 top-0 w-1 bg-slate-600" style={{ height: `${yoyoY}%` }} />
        {/* Yo-Yo */}
        <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl drop-shadow" style={{ top: `${yoyoY}%` }}>
          🪀
        </div>
      </div>
      <button onPointerDown={hit} className="mt-3 btn-3d btn-3d-purple px-10 py-3.5 rounded-3xl font-display font-bold text-2xl">
        TAP YO-YO! 🪀
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Z - Zebra Race (Jump over 4 hurdles — Final Celebration!)                  */
/* -------------------------------------------------------------------------- */
export const GameZ: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 4;
  const [jumping, setJumping] = useState(false);
  const [hurdleX, setHurdleX] = useState(95);
  const [cleared, setCleared] = useState(0);
  const hurdleXRef = useRef(95);
  const jumpingRef = useRef(false);
  const clearedRef = useRef(0);
  const doneRef = useRef(false);
  const countedRef = useRef(false);

  jumpingRef.current = jumping;

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  const doJump = () => {
    if (jumpingRef.current || doneRef.current) return;
    playJump();
    setJumping(true);
    window.setTimeout(() => setJumping(false), 540);
  };

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp') doJump();
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (doneRef.current) return;
      const nx = hurdleXRef.current - 2.3;
      if (nx <= 27 && nx >= 15 && !jumpingRef.current && !countedRef.current) {
        countedRef.current = true;
        hurdleXRef.current = 98;
        setHurdleX(98);
        onWrong('Jump over the hurdle!');
        onPoseChange('oops');
        window.setTimeout(() => { countedRef.current = false; }, 600);
        return;
      }
      if (nx < 8 && !countedRef.current) {
        countedRef.current = true;
        hurdleXRef.current = 98;
        setHurdleX(98);
        clearedRef.current += 1;
        setCleared(clearedRef.current);
        onProgress(clearedRef.current, goal);
        onScore(25);
        onCorrect(`Cleared ${clearedRef.current}/${goal}!`);
        onPoseChange('jumping');
        if (clearedRef.current >= goal && !doneRef.current) {
          doneRef.current = true;
          window.setTimeout(onComplete, 600);
        }
        window.setTimeout(() => { countedRef.current = false; }, 200);
        return;
      }
      hurdleXRef.current = nx;
      setHurdleX(nx);
    }, 45);
    return () => window.clearInterval(t);
  }, [onComplete, onCorrect, onPoseChange, onProgress, onScore, onWrong]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-3xl mx-auto">
      <div className="mb-3 font-display font-bold text-lg bg-white/95 px-5 py-1.5 rounded-2xl shadow">
        🦓 Hurdles Cleared: <span className="text-emerald-600 tabular-nums">{cleared}/{goal}</span>
      </div>
      <div
        onPointerDown={doJump}
        className="touch-game relative w-full h-[300px] rounded-[2rem] border-4 border-white shadow-xl overflow-hidden bg-gradient-to-b from-amber-200 via-orange-100 to-amber-500 cursor-pointer"
      >
        {/* Ground */}
        <div className="absolute bottom-0 inset-x-0 h-14 bg-amber-800/80" />
        {/* Zebra */}
        <div
          className="absolute left-[18%] -translate-x-1/2 text-7xl transition-transform duration-200 drop-shadow-md"
          style={{ bottom: jumping ? '118px' : '42px' }}
        >
          🦓
        </div>
        {/* Hurdle */}
        <div
          className="absolute bottom-11 -translate-x-1/2 w-8 h-16 rounded-t-xl bg-rose-600 border-4 border-white shadow-lg flex flex-col justify-evenly items-center"
          style={{ left: `${hurdleX}%` }}
        >
          <div className="w-full h-2 bg-white" />
          <div className="w-full h-2 bg-white" />
        </div>
      </div>
      <button onPointerDown={doJump} className="mt-3 btn-3d btn-3d-orange px-10 py-4 rounded-3xl font-display font-bold text-2xl">
        JUMP! 🦓
      </button>
    </div>
  );
};
