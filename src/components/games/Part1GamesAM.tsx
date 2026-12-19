import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { MiniGameProps } from '../../types';
import { playJump, playPop, playSplash } from '../../audio';

/* -------------------------------------------------------------------------- */
/* Shared Catching Engine (used by A - Apple Catch, H - Hen & Eggs, U - Rain) */
/* -------------------------------------------------------------------------- */
interface CatchItem {
  id: number;
  x: number; // % 8..92
  y: number; // % 0..100
  speed: number;
  good: boolean;
}

export const CatchGame: React.FC<
  MiniGameProps & {
    catcherEmoji: string;
    catcherLabel: string;
    goodRender: React.ReactNode;
    badRender: React.ReactNode;
    topBannerEmoji?: string;
    goal: number;
  }
> = ({
  onCorrect,
  onWrong,
  onScore,
  onComplete,
  onPoseChange,
  onProgress,
  catcherEmoji,
  catcherLabel,
  goodRender,
  badRender,
  topBannerEmoji,
  goal,
}) => {
  const [basketX, setBasketX] = useState(50);
  const [items, setItems] = useState<CatchItem[]>([]);
  const [caught, setCaught] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<CatchItem[]>([]);
  const basketXRef = useRef(50);
  const caughtRef = useRef(0);
  const doneRef = useRef(false);
  const nextId = useRef(1);

  basketXRef.current = basketX;

  useEffect(() => {
    onProgress(0, goal);
  }, [goal, onProgress]);

  useEffect(() => {
    const moveKeys = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setBasketX((x) => Math.max(10, x - 9));
      if (e.key === 'ArrowRight') setBasketX((x) => Math.min(90, x + 9));
    };
    window.addEventListener('keydown', moveKeys);
    return () => window.removeEventListener('keydown', moveKeys);
  }, []);

  useEffect(() => {
    const spawner = window.setInterval(() => {
      if (doneRef.current) return;
      const isGood = Math.random() < 0.72;
      const nextItems: CatchItem[] = [
        ...itemsRef.current.slice(-8),
        {
          id: nextId.current++,
          x: 12 + Math.random() * 76,
          y: -6,
          speed: 1.55 + Math.random() * 0.9,
          good: isGood,
        },
      ];
      itemsRef.current = nextItems;
      setItems(nextItems);
    }, 1050);

    const ticker = window.setInterval(() => {
      if (doneRef.current) return;
      const prev = itemsRef.current;
      const next: CatchItem[] = [];
      let goodHits = 0;
      let badHits = 0;

      for (const it of prev) {
        const ny = it.y + it.speed;
        const hitBasket = ny >= 75 && ny <= 90 && Math.abs(it.x - basketXRef.current) <= 13;
        if (hitBasket) {
          if (it.good) goodHits += 1;
          else badHits += 1;
          continue;
        }
        if (ny < 108) next.push({ ...it, y: ny });
      }

      itemsRef.current = next;
      setItems(next);

      if (goodHits > 0) {
        caughtRef.current += goodHits;
        setCaught(caughtRef.current);
        onProgress(caughtRef.current, goal);
        onScore(20 * goodHits);
        onCorrect('Super!');
        onPoseChange('jumping');
        if (caughtRef.current >= goal && !doneRef.current) {
          doneRef.current = true;
          window.setTimeout(onComplete, 450);
        }
      } else if (badHits > 0) {
        onWrong('Oops! Try Again!');
        onPoseChange('oops');
      }
    }, 45);

    return () => {
      window.clearInterval(spawner);
      window.clearInterval(ticker);
    };
  }, [goal, onComplete, onCorrect, onPoseChange, onProgress, onScore, onWrong]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!areaRef.current) return;
    const rect = areaRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setBasketX(Math.max(10, Math.min(90, pct)));
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-4 w-full max-w-3xl mx-auto">
      <div className="mb-2 font-display font-bold text-lg sm:text-xl text-slate-800 bg-white/90 px-4 py-1.5 rounded-2xl shadow-sm">
        {topBannerEmoji ? `${topBannerEmoji} ` : ''}Caught: <span className="text-emerald-600 tabular-nums">{caught} / {goal}</span>
      </div>

      <div
        ref={areaRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        className="touch-game relative w-full h-[360px] sm:h-[420px] rounded-[2rem] border-4 border-white shadow-xl overflow-hidden bg-gradient-to-b from-sky-200/80 via-white/30 to-emerald-300/75 cursor-ew-resize"
      >
        {items.map((it) => (
          <div
            key={it.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none"
            style={{ left: `${it.x}%`, top: `${it.y}%` }}
          >
            {it.good ? goodRender : badRender}
          </div>
        ))}

        {/* Player Catcher */}
        <div
          className="absolute bottom-3 -translate-x-1/2 flex flex-col items-center pointer-events-none transition-[left] duration-75"
          style={{ left: `${basketX}%` }}
          aria-label={catcherLabel}
        >
          <span className="text-5xl sm:text-6xl drop-shadow-md leading-none">{catcherEmoji}</span>
        </div>
      </div>

      {/* Big Touch Arrow Controls */}
      <div className="mt-3 flex items-center gap-6">
        <button
          onClick={() => setBasketX((x) => Math.max(10, x - 14))}
          className="btn-3d btn-3d-sky w-16 h-14 rounded-2xl flex items-center justify-center"
          aria-label="Move Left"
        >
          <ArrowLeft className="w-7 h-7" />
        </button>
        <span className="text-sm font-bold text-slate-700 bg-white/80 px-3 py-1 rounded-xl">
          Slide or tap arrows
        </span>
        <button
          onClick={() => setBasketX((x) => Math.min(90, x + 14))}
          className="btn-3d btn-3d-sky w-16 h-14 rounded-2xl flex items-center justify-center"
          aria-label="Move Right"
        >
          <ArrowRight className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* A - Apple Catch                                                            */
/* -------------------------------------------------------------------------- */
export const GameA: React.FC<MiniGameProps> = (props) => (
  <CatchGame
    {...props}
    goal={5}
    topBannerEmoji="🍎"
    catcherEmoji="🧺"
    catcherLabel="Apple Basket"
    goodRender={<span className="text-4xl sm:text-5xl drop-shadow">🍎</span>}
    badRender={
      <div className="w-11 h-11 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center text-white text-lg font-bold shadow">
        ✖
      </div>
    }
  />
);

/* -------------------------------------------------------------------------- */
/* B - Balloon Pop (Blue B balloons only, avoid red!)                         */
/* -------------------------------------------------------------------------- */
interface Balloon {
  id: number;
  x: number;
  y: number;
  blue: boolean;
  speed: number;
}

export const GameB: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 5;
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [popped, setPopped] = useState(0);
  const doneRef = useRef(false);
  const poppedRef = useRef(0);
  const nextId = useRef(1);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  useEffect(() => {
    const spawner = window.setInterval(() => {
      if (doneRef.current) return;
      const blue = Math.random() < 0.62;
      setBalloons((prev) => [
        ...prev.slice(-9),
        { id: nextId.current++, x: 10 + Math.random() * 80, y: 108, blue, speed: 0.9 + Math.random() * 0.6 },
      ]);
    }, 850);

    const ticker = window.setInterval(() => {
      if (doneRef.current) return;
      setBalloons((prev) => prev.map((b) => ({ ...b, y: b.y - b.speed })).filter((b) => b.y > -16));
    }, 45);

    return () => {
      window.clearInterval(spawner);
      window.clearInterval(ticker);
    };
  }, []);

  const pop = (b: Balloon) => {
    setBalloons((prev) => prev.filter((it) => it.id !== b.id));
    if (b.blue) {
      playPop();
      poppedRef.current += 1;
      setPopped(poppedRef.current);
      onProgress(poppedRef.current, goal);
      onScore(20);
      onCorrect('Super!');
      onPoseChange('jumping');
      if (poppedRef.current >= goal && !doneRef.current) {
        doneRef.current = true;
        window.setTimeout(onComplete, 450);
      }
    } else {
      onWrong('Pop BLUE B balloons!');
      onPoseChange('oops');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 w-full max-w-3xl mx-auto">
      <div className="mb-2 font-display font-bold text-lg bg-white/90 px-4 py-1.5 rounded-2xl shadow-sm">
        Pop <span className="text-blue-600">BLUE &ldquo;B&rdquo;</span> balloons: <span className="tabular-nums text-emerald-600">{popped}/{goal}</span>
      </div>
      <div className="relative w-full h-[380px] sm:h-[430px] rounded-[2rem] border-4 border-white shadow-xl overflow-hidden bg-gradient-to-b from-sky-300/70 to-sky-100/80">
        {balloons.map((b) => (
          <button
            key={b.id}
            onPointerDown={() => pop(b)}
            aria-label={b.blue ? 'Blue B balloon' : 'Red balloon'}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer active:scale-125 transition-transform"
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
          >
            <div
              className="w-16 h-20 rounded-full flex items-center justify-center font-display font-bold text-3xl text-white border-2 border-white/70 shadow-lg"
              style={{
                background: b.blue
                  ? 'radial-gradient(circle at 32% 28%, #60a5fa, #1d4ed8)'
                  : 'radial-gradient(circle at 32% 28%, #fb7185, #be123c)',
              }}
            >
              {b.blue ? 'B' : '●'}
            </div>
            <div className="w-0.5 h-8 bg-slate-600/60" />
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* C - Cat & Fish (Jump on 3 platforms to catch 3 fish)                       */
/* -------------------------------------------------------------------------- */
export const GameC: React.FC<MiniGameProps> = ({ onCorrect, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 3;
  const platforms = [
    { id: 0, left: 16, bottom: 32 },
    { id: 1, left: 50, bottom: 54 },
    { id: 2, left: 82, bottom: 72 },
  ];
  const [caughtIds, setCaughtIds] = useState<number[]>([]);
  const [catPos, setCatPos] = useState<{ left: number; bottom: number }>({ left: 14, bottom: 8 });

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  const jumpTo = (p: (typeof platforms)[number]) => {
    if (caughtIds.includes(p.id)) return;
    playJump();
    setCatPos({ left: p.left, bottom: p.bottom + 9 });
    const next = [...caughtIds, p.id];
    setCaughtIds(next);
    onProgress(next.length, goal);
    onScore(25);
    onCorrect('Meow! Super!');
    onPoseChange('jumping');
    if (next.length >= goal) {
      window.setTimeout(onComplete, 550);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 w-full max-w-3xl mx-auto">
      <div className="mb-2 font-display font-bold text-lg bg-white/90 px-4 py-1.5 rounded-2xl shadow-sm">
        Tap each fish to jump! Caught: <span className="text-emerald-600 tabular-nums">{caughtIds.length}/{goal}</span>
      </div>
      <div className="relative w-full h-[380px] sm:h-[430px] rounded-[2rem] border-4 border-white shadow-xl overflow-hidden bg-gradient-to-b from-sky-200 to-emerald-200">
        {platforms.map((p) => {
          const got = caughtIds.includes(p.id);
          return (
            <button
              key={p.id}
              onClick={() => jumpTo(p)}
              disabled={got}
              className="absolute -translate-x-1/2 flex flex-col items-center cursor-pointer disabled:cursor-default group"
              style={{ left: `${p.left}%`, bottom: `${p.bottom}%` }}
            >
              {!got && (
                <span className="text-5xl animate-bounce mb-1 group-hover:scale-125 transition-transform">🐟</span>
              )}
              <div className="w-28 h-6 rounded-full bg-gradient-to-b from-amber-400 to-amber-700 border-2 border-white shadow-md" />
            </button>
          );
        })}

        {/* Jumping Cat */}
        <div
          className="absolute -translate-x-1/2 transition-all duration-300 ease-out pointer-events-none"
          style={{ left: `${catPos.left}%`, bottom: `${catPos.bottom}%` }}
        >
          <span className="text-6xl drop-shadow-md">🐱</span>
        </div>

        {/* Ground */}
        <div className="absolute bottom-0 inset-x-0 h-10 bg-emerald-500/80" />
      </div>

      <button
        onClick={() => {
          const next = platforms.find((p) => !caughtIds.includes(p.id));
          if (next) jumpTo(next);
        }}
        className="mt-3 btn-3d btn-3d-orange px-8 py-3 rounded-2xl font-display font-bold text-xl"
      >
        Jump! 🐱
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* D - Dog Bone Dig (6 sand piles, 3 bones, 3 rocks)                          */
/* -------------------------------------------------------------------------- */
export const GameD: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 3;
  const [tiles] = useState<boolean[]>(() => {
    const arr = [true, true, true, false, false, false];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  });
  const [opened, setOpened] = useState<number[]>([]);
  const [found, setFound] = useState(0);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  const dig = (idx: number) => {
    if (opened.includes(idx)) return;
    setOpened((prev) => [...prev, idx]);
    if (tiles[idx]) {
      playPop();
      const nf = found + 1;
      setFound(nf);
      onProgress(nf, goal);
      onScore(25);
      onCorrect('Woof! Found a Bone!');
      onPoseChange('jumping');
      if (nf >= goal) window.setTimeout(onComplete, 550);
    } else {
      onWrong('Oops! That is a rock!');
      onPoseChange('oops');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-2xl mx-auto">
      <div className="mb-3 font-display font-bold text-xl bg-white/90 px-5 py-2 rounded-2xl shadow-sm">
        🐶 Bones Found: <span className="text-amber-600 tabular-nums">{found}/{goal}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full card-3d rounded-[2rem] p-5 bg-amber-100/90">
        {tiles.map((isBone, i) => {
          const isOpen = opened.includes(i);
          return (
            <button
              key={i}
              onClick={() => dig(i)}
              disabled={isOpen}
              className={`h-32 sm:h-36 rounded-3xl flex flex-col items-center justify-center border-4 border-white shadow-md transition-transform active:scale-95 cursor-pointer ${
                isOpen
                  ? isBone
                    ? 'bg-emerald-100'
                    : 'bg-slate-200'
                  : 'bg-gradient-to-b from-amber-300 to-amber-500 hover:scale-105'
              }`}
            >
              <span className="text-5xl sm:text-6xl">
                {isOpen ? (isBone ? '🦴' : '🪨') : '🏜️'}
              </span>
              <span className="font-display font-bold text-sm mt-1 text-slate-800">
                {isOpen ? (isBone ? 'Bone!' : 'Rock') : 'Tap to Dig'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* E - Elephant Shower (Spray water on 5 flowers)                             */
/* -------------------------------------------------------------------------- */
export const GameE: React.FC<MiniGameProps> = ({ onCorrect, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 5;
  const [watered, setWatered] = useState<number[]>([]);
  const [spraying, setSpraying] = useState<number | null>(null);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  const spray = (idx: number) => {
    if (watered.includes(idx)) return;
    playSplash();
    setSpraying(idx);
    window.setTimeout(() => setSpraying(null), 400);
    const next = [...watered, idx];
    setWatered(next);
    onProgress(next.length, goal);
    onScore(20);
    onCorrect('Splash! Flower Bloomed!');
    onPoseChange('jumping');
    if (next.length >= goal) window.setTimeout(onComplete, 550);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-3xl mx-auto">
      <div className="mb-3 font-display font-bold text-lg bg-white/90 px-4 py-1.5 rounded-2xl shadow-sm">
        💧 Watered Flowers: <span className="text-emerald-600 tabular-nums">{watered.length}/{goal}</span>
      </div>
      <div className="card-3d rounded-[2rem] w-full p-5 sm:p-7 flex flex-col items-center gap-6 bg-emerald-50/90">
        <div className="flex items-center gap-3">
          <span className={`text-7xl transition-transform ${spraying !== null ? 'scale-110 -rotate-6' : ''}`}>🐘</span>
          <span className={`text-4xl transition-opacity ${spraying !== null ? 'opacity-100' : 'opacity-40'}`}>💦</span>
          <span className="font-display font-bold text-lg text-emerald-800">Tap each flower to spray!</span>
        </div>

        <div className="grid grid-cols-5 gap-2 sm:gap-4 w-full">
          {[0, 1, 2, 3, 4].map((idx) => {
            const bloomed = watered.includes(idx);
            return (
              <button
                key={idx}
                onPointerDown={() => spray(idx)}
                className={`relative h-28 sm:h-32 rounded-3xl border-4 border-white shadow-md flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 ${
                  bloomed ? 'bg-emerald-200 scale-105' : 'bg-amber-100 hover:bg-sky-100'
                }`}
              >
                {spraying === idx && (
                  <span className="absolute -top-4 text-3xl animate-bounce">💦</span>
                )}
                <span className="text-4xl sm:text-5xl transition-transform duration-300">
                  {bloomed ? '🌺' : '🌱'}
                </span>
                <span className="font-display font-bold text-xs mt-1 text-slate-700">
                  {bloomed ? 'Happy!' : 'Water Me'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* F - Fish Feed (Tap worms to feed 4 fish, avoid trash)                      */
/* -------------------------------------------------------------------------- */
export const GameF: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 4;
  const [fed, setFed] = useState(0);
  const [selectedFood, setSelectedFood] = useState<'worm' | 'trash' | null>(null);
  const foods: Array<{ id: number; type: 'worm' | 'trash'; emoji: string; label: string }> = [
    { id: 1, type: 'worm', emoji: '🪱', label: 'Worm' },
    { id: 2, type: 'trash', emoji: '🥫', label: 'Can' },
    { id: 3, type: 'worm', emoji: '🪱', label: 'Worm' },
    { id: 4, type: 'trash', emoji: '🧦', label: 'Sock' },
  ];

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  const giveFood = (type: 'worm' | 'trash') => {
    if (type === 'worm') {
      playSplash();
      const nf = fed + 1;
      setFed(nf);
      setSelectedFood(null);
      onProgress(nf, goal);
      onScore(20);
      onCorrect('Yum! Super!');
      onPoseChange('jumping');
      if (nf >= goal) window.setTimeout(onComplete, 550);
    } else {
      onWrong('Oops! Fish eats worms!');
      onPoseChange('oops');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-3xl mx-auto">
      <div className="mb-3 font-display font-bold text-lg bg-white/90 px-4 py-1.5 rounded-2xl shadow-sm">
        🐟 Fish Fed: <span className="text-sky-700 tabular-nums">{fed}/{goal}</span>
      </div>
      <div className="w-full rounded-[2rem] border-4 border-white shadow-xl bg-gradient-to-b from-cyan-400 to-blue-700 p-6 flex flex-col items-center gap-6">
        <div className="flex items-center justify-center gap-4 flex-wrap">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              onClick={() => {
                if (selectedFood) giveFood(selectedFood);
              }}
              className={`w-20 h-20 rounded-3xl flex items-center justify-center text-5xl border-4 border-white/60 transition-transform ${
                i < fed ? 'bg-emerald-400/50 scale-105' : 'bg-white/20 animate-float-slow'
              }`}
              style={{ animationDelay: `${i * 0.35}s` }}
              aria-label={`Fish ${i + 1}`}
            >
              {i < fed ? '🐠' : '🐟'}
            </button>
          ))}
        </div>

        <p className="font-display font-bold text-white text-lg text-center">
          Tap the yummy WORM to feed the fish!
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
          {foods.map((f) => (
            <button
              key={f.id}
              onClick={() => giveFood(f.type)}
              className="btn-3d btn-3d-white rounded-2xl py-4 flex flex-col items-center justify-center"
            >
              <span className="text-4xl">{f.emoji}</span>
              <span className="font-display font-bold text-sm mt-1 text-slate-800">{f.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* G - Grapes Pick (Tap 6 purple grapes before they fall)                     */
/* -------------------------------------------------------------------------- */
interface GrapeNode {
  id: number;
  x: number;
  y: number;
  picked: boolean;
}

export const GameG: React.FC<MiniGameProps> = ({ onCorrect, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 6;
  const grapesRef = useRef<GrapeNode[]>([
    { id: 1, x: 20, y: 26, picked: false },
    { id: 2, x: 42, y: 20, picked: false },
    { id: 3, x: 64, y: 28, picked: false },
    { id: 4, x: 82, y: 22, picked: false },
    { id: 5, x: 32, y: 52, picked: false },
    { id: 6, x: 58, y: 56, picked: false },
  ]);
  const [grapes, setGrapes] = useState<GrapeNode[]>(grapesRef.current);
  const pickedCount = grapes.filter((g) => g.picked).length;

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  useEffect(() => {
    const t = window.setInterval(() => {
      const next = grapesRef.current.map((g) => {
        if (g.picked) return g;
        const ny = g.y + 0.55;
        return { ...g, y: ny > 86 ? 20 + (g.id % 3) * 6 : ny };
      });
      grapesRef.current = next;
      setGrapes(next);
    }, 90);
    return () => window.clearInterval(t);
  }, []);

  const pick = (id: number) => {
    const target = grapesRef.current.find((g) => g.id === id);
    if (!target || target.picked) return;
    playPop();
    const next = grapesRef.current.map((g) => (g.id === id ? { ...g, picked: true } : g));
    grapesRef.current = next;
    setGrapes(next);
    const c = next.filter((g) => g.picked).length;
    onProgress(c, goal);
    onScore(20);
    onCorrect('Sweet! Super!');
    onPoseChange('jumping');
    if (c >= goal) window.setTimeout(onComplete, 500);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 w-full max-w-3xl mx-auto">
      <div className="mb-2 font-display font-bold text-lg bg-white/90 px-4 py-1.5 rounded-2xl shadow-sm">
        🍇 Picked Grapes: <span className="text-purple-700 tabular-nums">{pickedCount}/{goal}</span>
      </div>
      <div className="relative w-full h-[380px] sm:h-[420px] rounded-[2rem] border-4 border-white shadow-xl overflow-hidden bg-gradient-to-b from-amber-100 to-green-200">
        {/* Vine Bar */}
        <div className="absolute top-12 inset-x-4 h-5 rounded-full bg-green-700 shadow-md" />
        {grapes.map(
          (g) =>
            !g.picked && (
              <button
                key={g.id}
                onPointerDown={() => pick(g.id)}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer active:scale-125 transition-transform"
                style={{ left: `${g.x}%`, top: `${g.y}%` }}
                aria-label="Pick grapes"
              >
                <span className="text-6xl drop-shadow-md">🍇</span>
              </button>
            )
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* H - Hen & Eggs                                                             */
/* -------------------------------------------------------------------------- */
export const GameH: React.FC<MiniGameProps> = (props) => (
  <CatchGame
    {...props}
    goal={5}
    topBannerEmoji="🐔"
    catcherEmoji="🧺"
    catcherLabel="Egg Basket"
    goodRender={<span className="text-4xl sm:text-5xl drop-shadow">🥚</span>}
    badRender={
      <div className="w-11 h-11 rounded-full bg-amber-900 border-2 border-white flex items-center justify-center text-white text-xl shadow">
        💥
      </div>
    }
  />
);

/* -------------------------------------------------------------------------- */
/* I - Ice Cream Tower (Order: Pink, Mint, Yellow, White)                     */
/* -------------------------------------------------------------------------- */
export const GameI: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const order = [
    { name: 'Pink', color: '#f472b6', border: '#db2777' },
    { name: 'Mint', color: '#6ee7b7', border: '#059669' },
    { name: 'Yellow', color: '#fde047', border: '#ca8a04' },
    { name: 'White', color: '#f8fafc', border: '#94a3b8' },
  ];
  const [stack, setStack] = useState<typeof order>([]);

  useEffect(() => {
    onProgress(0, order.length);
  }, [onProgress, order.length]);

  const pickScoop = (scoop: (typeof order)[number]) => {
    const needed = order[stack.length];
    if (!needed) return;
    if (scoop.name === needed.name) {
      playPop();
      const next = [...stack, scoop];
      setStack(next);
      onProgress(next.length, order.length);
      onScore(25);
      onCorrect(`Yummy ${scoop.name}!`);
      onPoseChange('jumping');
      if (next.length >= order.length) window.setTimeout(onComplete, 600);
    } else {
      onWrong(`Tap ${needed.name} next!`);
      onPoseChange('oops');
    }
  };

  const nextColor = order[stack.length]?.name;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-2xl mx-auto">
      <div className="mb-3 font-display font-bold text-lg bg-white/95 px-5 py-2 rounded-2xl shadow-sm text-center">
        Order: Pink → Mint → Yellow → White
        {nextColor && <div className="text-pink-600 text-base">Tap next: {nextColor}!</div>}
      </div>

      <div className="card-3d rounded-[2rem] w-full p-5 sm:p-7 flex flex-col sm:flex-row items-center justify-around gap-6 bg-pink-50/90">
        {/* Built Tower */}
        <div className="flex flex-col items-center justify-end h-64 w-40">
          <div className="flex flex-col-reverse items-center -mb-3 z-10">
            {stack.map((s, i) => (
              <div
                key={i}
                className="w-20 h-14 rounded-full border-4 shadow-md -mb-4 animate-pop-in"
                style={{ backgroundColor: s.color, borderColor: s.border }}
              />
            ))}
          </div>
          <div
            className="w-20 h-24 shadow-lg"
            style={{
              background: 'repeating-linear-gradient(45deg, #d97706, #d97706 6px, #b45309 6px, #b45309 12px)',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            }}
          />
        </div>

        {/* Scoop Buttons */}
        <div className="grid grid-cols-2 gap-3">
          {order.map((s) => (
            <button
              key={s.name}
              onClick={() => pickScoop(s)}
              className="btn-3d btn-3d-white w-28 h-24 rounded-3xl flex flex-col items-center justify-center gap-1"
            >
              <div className="w-12 h-12 rounded-full border-4 shadow" style={{ backgroundColor: s.color, borderColor: s.border }} />
              <span className="font-display font-bold text-sm text-slate-800">{s.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* J - Juice Jumble (Match 3 pairs of juice glasses)                          */
/* -------------------------------------------------------------------------- */
export const GameJ: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 3;
  const [cards] = useState(() => {
    const base = [
      { id: 0, pair: 'orange', emoji: '🍊', label: 'Orange' },
      { id: 1, pair: 'orange', emoji: '🍊', label: 'Orange' },
      { id: 2, pair: 'berry', emoji: '🍓', label: 'Berry' },
      { id: 3, pair: 'berry', emoji: '🍓', label: 'Berry' },
      { id: 4, pair: 'mango', emoji: '🥭', label: 'Mango' },
      { id: 5, pair: 'mango', emoji: '🥭', label: 'Mango' },
    ];
    for (let i = base.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [base[i], base[j]] = [base[j], base[i]];
    }
    return base;
  });
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const lockRef = useRef(false);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  const flip = (idx: number) => {
    if (lockRef.current || flipped.includes(idx) || matched.includes(cards[idx].pair)) return;
    playPop();
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      lockRef.current = true;
      const a = cards[next[0]];
      const b = cards[next[1]];
      if (a.pair === b.pair) {
        const nm = [...matched, a.pair];
        setMatched(nm);
        setFlipped([]);
        lockRef.current = false;
        onProgress(nm.length, goal);
        onScore(25);
        onCorrect('Juicy Match!');
        onPoseChange('jumping');
        if (nm.length >= goal) window.setTimeout(onComplete, 550);
      } else {
        onWrong('Try Again!');
        onPoseChange('oops');
        window.setTimeout(() => {
          setFlipped([]);
          lockRef.current = false;
        }, 700);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-2xl mx-auto">
      <div className="mb-3 font-display font-bold text-lg bg-white/90 px-4 py-1.5 rounded-2xl shadow-sm">
        🧃 Pairs Matched: <span className="text-amber-600 tabular-nums">{matched.length}/{goal}</span>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full card-3d rounded-[2rem] p-5 bg-amber-50/90">
        {cards.map((c, idx) => {
          const open = flipped.includes(idx) || matched.includes(c.pair);
          return (
            <button
              key={c.id}
              onClick={() => flip(idx)}
              className={`h-32 sm:h-36 rounded-3xl border-4 border-white shadow-md flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 ${
                open ? 'bg-white' : 'bg-gradient-to-b from-amber-400 to-orange-500'
              }`}
            >
              {open ? (
                <>
                  <span className="text-5xl">{c.emoji}</span>
                  <span className="font-display font-bold text-xs text-slate-700 mt-1">{c.label} Juice</span>
                </>
              ) : (
                <span className="font-display font-bold text-4xl text-white">?</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* K - Kite Fly (Hold to fly up, release to go down; 3 stars, avoid birds)    */
/* -------------------------------------------------------------------------- */
interface SkyObj {
  id: number;
  x: number;
  y: number;
  star: boolean;
}

export const GameK: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 3;
  const [kiteY, setKiteY] = useState(50);
  const [holding, setHolding] = useState(false);
  const [stars, setStars] = useState(0);
  const [objs, setObjs] = useState<SkyObj[]>([]);
  const objsRef = useRef<SkyObj[]>([]);
  const kiteYRef = useRef(50);
  const holdingRef = useRef(false);
  const starsRef = useRef(0);
  const doneRef = useRef(false);
  const nextId = useRef(1);

  kiteYRef.current = kiteY;
  holdingRef.current = holding;

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  useEffect(() => {
    const spawner = window.setInterval(() => {
      if (doneRef.current) return;
      const star = Math.random() < 0.6;
      const nextObjs: SkyObj[] = [
        ...objsRef.current.slice(-6),
        { id: nextId.current++, x: 105, y: 16 + Math.random() * 68, star },
      ];
      objsRef.current = nextObjs;
      setObjs(nextObjs);
    }, 1250);

    const ticker = window.setInterval(() => {
      if (doneRef.current) return;
      setKiteY((y) => Math.max(10, Math.min(88, y + (holdingRef.current ? -2.4 : 1.7))));
      const next: SkyObj[] = [];
      let starHits = 0;
      let birdHits = 0;

      for (const o of objsRef.current) {
        const nx = o.x - 2.1;
        const hit = nx >= 12 && nx <= 26 && Math.abs(o.y - kiteYRef.current) <= 13;
        if (hit) {
          if (o.star) starHits += 1;
          else birdHits += 1;
          continue;
        }
        if (nx > -10) next.push({ ...o, x: nx });
      }

      objsRef.current = next;
      setObjs(next);

      if (starHits > 0) {
        starsRef.current += starHits;
        setStars(starsRef.current);
        onProgress(starsRef.current, goal);
        onScore(25 * starHits);
        onCorrect('High Flyer! Star!');
        onPoseChange('jumping');
        if (starsRef.current >= goal && !doneRef.current) {
          doneRef.current = true;
          window.setTimeout(onComplete, 500);
        }
      } else if (birdHits > 0) {
        onWrong('Watch out for birds!');
        onPoseChange('oops');
      }
    }, 45);

    return () => {
      window.clearInterval(spawner);
      window.clearInterval(ticker);
    };
  }, [onComplete, onCorrect, onPoseChange, onProgress, onScore, onWrong]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 w-full max-w-3xl mx-auto">
      <div className="mb-2 font-display font-bold text-lg bg-white/90 px-4 py-1.5 rounded-2xl shadow-sm">
        ⭐ Stars: <span className="text-amber-600 tabular-nums">{stars}/{goal}</span>
      </div>
      <div
        onPointerDown={() => setHolding(true)}
        onPointerUp={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
        className="touch-game relative w-full h-[350px] sm:h-[400px] rounded-[2rem] border-4 border-white shadow-xl overflow-hidden bg-gradient-to-b from-sky-400 via-sky-200 to-sky-100 cursor-pointer"
      >
        {/* Kite */}
        <div
          className="absolute left-[18%] -translate-x-1/2 -translate-y-1/2 transition-[top] duration-75"
          style={{ top: `${kiteY}%` }}
        >
          <span className="text-6xl drop-shadow-md">🪁</span>
        </div>

        {/* Stars and Birds */}
        {objs.map((o) => (
          <div
            key={o.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{ left: `${o.x}%`, top: `${o.y}%` }}
          >
            <span className="text-5xl drop-shadow">{o.star ? '⭐' : '🐦'}</span>
          </div>
        ))}
      </div>
      <button
        onPointerDown={() => setHolding(true)}
        onPointerUp={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
        className="mt-3 btn-3d btn-3d-sky px-9 py-3.5 rounded-2xl font-display font-bold text-xl"
      >
        {holding ? 'Flying UP! 🪁' : 'HOLD to Fly Up'}
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* L - Lion Maze (Simple 3x3 maze to the Den)                                 */
/* -------------------------------------------------------------------------- */
export const GameL: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  // 0 = open, 1 = bush wall. Guaranteed path: (0,0)->(1,0)->(1,1)->(1,2)->(2,2)
  const maze = [
    [0, 0, 1],
    [1, 0, 0],
    [1, 1, 0],
  ];
  const [pos, setPos] = useState({ r: 0, c: 0 });

  useEffect(() => {
    onProgress(0, 1);
  }, [onProgress]);

  const move = (dr: number, dc: number) => {
    const nr = pos.r + dr;
    const nc = pos.c + dc;
    if (nr < 0 || nr > 2 || nc < 0 || nc > 2 || maze[nr][nc] === 1) {
      onWrong('Oops! Bush wall!');
      onPoseChange('oops');
      return;
    }
    playJump();
    setPos({ r: nr, c: nc });
    if (nr === 2 && nc === 2) {
      onProgress(1, 1);
      onScore(50);
      onCorrect('Roar! Lion reached his Den!');
      onPoseChange('jumping');
      window.setTimeout(onComplete, 600);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') move(-1, 0);
      if (e.key === 'ArrowDown') move(1, 0);
      if (e.key === 'ArrowLeft') move(0, -1);
      if (e.key === 'ArrowRight') move(0, 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-xl mx-auto">
      <div className="card-3d rounded-[2rem] p-5 bg-amber-50/95">
        <div className="grid grid-cols-3 gap-3 mb-5">
          {maze.map((row, r) =>
            row.map((cell, c) => {
              const isLion = pos.r === r && pos.c === c;
              const isDen = r === 2 && c === 2;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 border-white shadow flex items-center justify-center text-5xl ${
                    cell === 1 ? 'bg-green-700' : isDen ? 'bg-amber-300' : 'bg-amber-100'
                  }`}
                >
                  {isLion ? '🦁' : isDen ? '🏠' : cell === 1 ? '🌳' : ''}
                </div>
              );
            })
          )}
        </div>

        {/* Arrow Pad */}
        <div className="flex flex-col items-center gap-2">
          <button onClick={() => move(-1, 0)} aria-label="Up" className="btn-3d btn-3d-orange w-16 h-14 rounded-2xl flex items-center justify-center">
            <ArrowUp className="w-7 h-7" />
          </button>
          <div className="flex items-center gap-3">
            <button onClick={() => move(0, -1)} aria-label="Left" className="btn-3d btn-3d-orange w-16 h-14 rounded-2xl flex items-center justify-center">
              <ArrowLeft className="w-7 h-7" />
            </button>
            <button onClick={() => move(1, 0)} aria-label="Down" className="btn-3d btn-3d-orange w-16 h-14 rounded-2xl flex items-center justify-center">
              <ArrowDown className="w-7 h-7" />
            </button>
            <button onClick={() => move(0, 1)} aria-label="Right" className="btn-3d btn-3d-orange w-16 h-14 rounded-2xl flex items-center justify-center">
              <ArrowRight className="w-7 h-7" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* M - Monkey Bananas (Timing game: grab 5 bananas in green zone)             */
/* -------------------------------------------------------------------------- */
export const GameM: React.FC<MiniGameProps> = ({ onCorrect, onWrong, onScore, onComplete, onPoseChange, onProgress }) => {
  const goal = 5;
  const [marker, setMarker] = useState(50);
  const [grabbed, setGrabbed] = useState(0);
  const dirRef = useRef(1);
  const doneRef = useRef(false);

  useEffect(() => {
    onProgress(0, goal);
  }, [onProgress]);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (doneRef.current) return;
      setMarker((m) => {
        let nm = m + dirRef.current * 2.8;
        if (nm >= 94) { nm = 94; dirRef.current = -1; }
        if (nm <= 6) { nm = 6; dirRef.current = 1; }
        return nm;
      });
    }, 30);
    return () => window.clearInterval(t);
  }, []);

  const grab = () => {
    if (doneRef.current) return;
    if (marker >= 34 && marker <= 66) {
      playPop();
      const ng = grabbed + 1;
      setGrabbed(ng);
      onProgress(ng, goal);
      onScore(20);
      onCorrect('Yum! Banana!');
      onPoseChange('jumping');
      if (ng >= goal) {
        doneRef.current = true;
        window.setTimeout(onComplete, 550);
      }
    } else {
      onWrong('Wait for the green zone!');
      onPoseChange('oops');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-2xl mx-auto">
      <div className="card-3d rounded-[2rem] w-full p-6 text-center bg-emerald-50/95">
        <div className="text-7xl mb-2 animate-float-slow">🐵</div>
        <div className="font-display font-bold text-xl mb-5">
          Bananas Grabbed: <span className="text-amber-600 tabular-nums">{grabbed}/{goal}</span>
        </div>

        {/* Timing Bar */}
        <div className="relative h-16 w-full rounded-full bg-slate-200 border-4 border-white shadow-inner overflow-hidden mb-6">
          <div className="absolute inset-y-0 left-[34%] right-[34%] bg-emerald-400/80 border-x-4 border-emerald-600 flex items-center justify-center">
            <span className="text-3xl opacity-70">🎯</span>
          </div>
          <div
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl drop-shadow"
            style={{ left: `${marker}%` }}
          >
            🍌
          </div>
        </div>

        <button onPointerDown={grab} className="btn-3d btn-3d-gold px-10 py-4 rounded-3xl font-display font-bold text-2xl">
          GRAB BANANA! 🍌
        </button>
      </div>
    </div>
  );
};
