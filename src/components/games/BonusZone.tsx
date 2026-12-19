import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Award, Check, Home, Printer, Star } from 'lucide-react';
import { BONUS_ACTIVITIES } from '../../data/stages';
import { BonusConfig, GameProgress } from '../../types';
import { playDing, playFanfare, playOops, playPop, speak } from '../../audio';
import { SkillFulBoy } from '../SkillFulBoy';
import { ConfettiBurst } from '../StageHud';

interface BonusZoneProps {
  progress: GameProgress;
  onCompleteBonus: (id: number) => void;
  onHome: () => void;
}

interface ActivityProps {
  onWin: (msg?: string) => void;
  onGood: (msg: string) => void;
  onBad: (msg: string) => void;
}

/* -------------------------------------------------------------------------- */
/* Bonus 1 - Trace The Letter                                                 */
/* -------------------------------------------------------------------------- */
const Bonus1Trace: React.FC<ActivityProps> = ({ onWin, onGood }) => {
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const [letter, setLetter] = useState('A');
  const [pct, setPct] = useState(0);
  const [pencil, setPencil] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const hitCountRef = useRef(0);
  const wonRef = useRef(false);
  const guideCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const visitedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);

    // Draw dotted guide
    ctx.save();
    ctx.font = 'bold 215px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 6;
    ctx.setLineDash([12, 10]);
    ctx.strokeText(letter, c.width / 2, c.height / 2 + 8);
    ctx.restore();

    // Offscreen hitmask for measuring tracing accuracy
    const gc = document.createElement('canvas');
    gc.width = c.width;
    gc.height = c.height;
    const gctx = gc.getContext('2d');
    if (gctx) {
      gctx.font = 'bold 215px Fredoka, Nunito, sans-serif';
      gctx.textAlign = 'center';
      gctx.textBaseline = 'middle';
      gctx.strokeStyle = '#000';
      gctx.lineWidth = 34;
      gctx.strokeText(letter, gc.width / 2, gc.height / 2 + 8);
    }
    guideCanvasRef.current = gc;
    visitedRef.current.clear();
    hitCountRef.current = 0;
    wonRef.current = false;
    setPct(0);
  }, [letter]);

  const traceAt = (clientX: number, clientY: number) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * c.width;
    const y = ((clientY - rect.top) / rect.height) * c.height;
    setPencil({ x: (x / c.width) * 100, y: (y / c.height) * 100 });
    if (!drawingRef.current) return;

    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    const gc = guideCanvasRef.current;
    if (gc && !wonRef.current) {
      const gctx = gc.getContext('2d');
      if (gctx) {
        const px = gctx.getImageData(Math.round(x), Math.round(y), 1, 1).data;
        if (px[3] > 20) {
          const cell = `${Math.floor(x / 18)}_${Math.floor(y / 18)}`;
          if (!visitedRef.current.has(cell)) {
            visitedRef.current.add(cell);
            hitCountRef.current += 1;
            const targetCells = 24;
            const newPct = Math.min(100, Math.round((hitCountRef.current / targetCells) * 100));
            setPct(newPct);
            if (newPct >= 100) {
              wonRef.current = true;
              onGood('Super Tracing!');
              window.setTimeout(() => onWin('Super Tracing!'), 650);
            }
          }
        }
      }
    }
  };

  return (
    <div className="card-3d rounded-[2rem] p-5 w-full max-w-xl mx-auto text-center">
      <div className="flex items-center justify-center gap-2 mb-3">
        {letters.map((l) => (
          <button
            key={l}
            onClick={() => setLetter(l)}
            className={`btn-3d w-11 h-11 rounded-xl font-display font-bold text-xl ${
              letter === l ? 'btn-3d-pink' : 'btn-3d-white'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mb-2 font-display font-bold text-lg text-slate-700">
        Trace letter <span className="text-rose-600">{letter}</span> with your finger! — <span className="tabular-nums text-emerald-600">{pct}%</span>
      </div>

      <div className="relative w-[290px] h-[290px] mx-auto rounded-3xl border-4 border-dashed border-sky-300 bg-sky-50 overflow-hidden touch-game">
        <canvas
          ref={canvasRef}
          width={290}
          height={290}
          onPointerDown={(e) => {
            drawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            traceAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => traceAt(e.clientX, e.clientY)}
          onPointerUp={() => { drawingRef.current = false; }}
          className="w-full h-full cursor-crosshair"
        />
        {pencil && (
          <span
            className="pointer-events-none absolute text-4xl -translate-x-1 -translate-y-full"
            style={{ left: `${pencil.x}%`, top: `${pencil.y}%` }}
          >
            ✏️
          </span>
        )}
      </div>

      <button
        onClick={() => {
          setLetter((prev) => prev);
          const c = canvasRef.current;
          if (c) {
            const ctx = c.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, c.width, c.height);
              ctx.save();
              ctx.font = 'bold 215px Fredoka, Nunito, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 6;
              ctx.setLineDash([12, 10]);
              ctx.strokeText(letter, c.width / 2, c.height / 2 + 8);
              ctx.restore();
            }
          }
          visitedRef.current.clear();
          hitCountRef.current = 0;
          wonRef.current = false;
          setPct(0);
        }}
        className="mt-3 btn-3d btn-3d-white px-5 py-2 rounded-xl font-display font-bold text-sm"
      >
        Clear &amp; Try Again
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bonus 2 - Find & Colour (9-letter grid, find 3 A's, tap turns Red)         */
/* -------------------------------------------------------------------------- */
const Bonus2FindColour: React.FC<ActivityProps> = ({ onWin, onGood, onBad }) => {
  const grid = ['A', 'B', 'C', 'D', 'A', 'E', 'F', 'G', 'A'];
  const [colored, setColored] = useState<number[]>([]);

  const tap = (ch: string, i: number) => {
    if (colored.includes(i)) return;
    if (ch === 'A') {
      playPop();
      const next = [...colored, i];
      setColored(next);
      onGood('Red A! Super!');
      if (next.length >= 3) window.setTimeout(() => onWin('You painted all 3 A\'s!'), 550);
    } else {
      onBad('Find letter A!');
    }
  };

  return (
    <div className="card-3d rounded-[2rem] p-6 w-full max-w-md mx-auto text-center">
      <h3 className="font-display text-2xl font-bold text-slate-800 mb-1">
        Find &amp; Colour all <span className="text-rose-600">A</span> Red!
      </h3>
      <p className="text-sm font-bold text-slate-500 mb-4 tabular-nums">Found: {colored.length} / 3</p>
      <div className="grid grid-cols-3 gap-3">
        {grid.map((ch, i) => {
          const isRed = colored.includes(i);
          return (
            <button
              key={i}
              onClick={() => tap(ch, i)}
              className={`btn-3d h-24 rounded-2xl font-display font-bold text-4xl ${
                isRed ? 'btn-3d-pink' : 'btn-3d-white text-slate-800'
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bonus 3 - Fill In The Blank (5 questions)                                  */
/* -------------------------------------------------------------------------- */
const Bonus3FillBlank: React.FC<ActivityProps> = ({ onWin, onGood, onBad }) => {
  const qs = [
    { prompt: ['a', '_', 'c'], ans: 'b', opts: ['b', 'x', 'z'] },
    { prompt: ['d', '_', 'f'], ans: 'e', opts: ['m', 'e', 'k'] },
    { prompt: ['g', '_', 'i'], ans: 'h', opts: ['h', 'p', 't'] },
    { prompt: ['j', '_', 'l'], ans: 'k', opts: ['r', 'q', 'k'] },
    { prompt: ['m', '_', 'o'], ans: 'n', opts: ['n', 's', 'v'] },
  ];
  const [idx, setIdx] = useState(0);
  const q = qs[idx];

  const pick = (opt: string) => {
    if (opt === q.ans) {
      playPop();
      onGood(`Yes! ${q.ans}!`);
      if (idx + 1 >= qs.length) window.setTimeout(() => onWin('All 5 Blanks Solved!'), 550);
      else setIdx(idx + 1);
    } else {
      onBad('Try Again!');
    }
  };

  return (
    <div className="card-3d rounded-[2rem] p-6 w-full max-w-lg mx-auto text-center">
      <div className="text-sm font-bold text-slate-500 mb-2 tabular-nums">Question {idx + 1} / {qs.length}</div>
      <div className="flex items-center justify-center gap-4 my-6">
        {q.prompt.map((ch, i) => (
          <div
            key={i}
            className={`w-20 h-24 rounded-3xl flex items-center justify-center font-display font-bold text-5xl border-4 border-white shadow-md ${
              ch === '_' ? 'bg-amber-200 text-amber-800 border-dashed border-amber-500' : 'bg-sky-100 text-indigo-800'
            }`}
          >
            {ch}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4">
        {q.opts.map((opt) => (
          <button key={opt} onClick={() => pick(opt)} className="btn-3d btn-3d-gold py-4 rounded-2xl font-display font-bold text-4xl">
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bonus 4 - Shadow Match (Apple, Ball, Cat, Dog)                             */
/* -------------------------------------------------------------------------- */
const Bonus4ShadowMatch: React.FC<ActivityProps> = ({ onWin, onGood, onBad }) => {
  const items = [
    { id: 'apple', emoji: '🍎', label: 'Apple' },
    { id: 'ball', emoji: '⚽', label: 'Ball' },
    { id: 'cat', emoji: '🐱', label: 'Cat' },
    { id: 'dog', emoji: '🐶', label: 'Dog' },
  ];
  const shadows = [
    { id: 'cat', emoji: '🐱' },
    { id: 'dog', emoji: '🐶' },
    { id: 'apple', emoji: '🍎' },
    { id: 'ball', emoji: '⚽' },
  ];
  const [selected, setSelected] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);

  const tapShadow = (sid: string) => {
    if (!selected) {
      onBad('Tap a picture on the left first!');
      return;
    }
    if (selected === sid) {
      playPop();
      const next = [...matched, sid];
      setMatched(next);
      setSelected(null);
      onGood('Perfect Shadow Match!');
      if (next.length >= 4) window.setTimeout(() => onWin('All Shadows Matched!'), 550);
    } else {
      onBad('Try another shadow!');
      setSelected(null);
    }
  };

  return (
    <div className="card-3d rounded-[2rem] p-5 w-full max-w-lg mx-auto">
      <p className="font-display font-bold text-lg text-center text-slate-700 mb-4">
        Tap a picture, then tap its matching shadow!
      </p>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-3">
          {items.map((it) => {
            const done = matched.includes(it.id);
            const active = selected === it.id;
            return (
              <button
                key={it.id}
                disabled={done}
                onClick={() => setSelected(it.id)}
                className={`w-full h-18 py-2 rounded-2xl border-4 flex items-center justify-center gap-2 font-display font-bold transition-all cursor-pointer ${
                  done ? 'bg-emerald-100 border-emerald-300 opacity-60' : active ? 'bg-amber-200 border-amber-500 scale-105' : 'bg-white border-slate-200'
                }`}
              >
                <span className="text-4xl">{it.emoji}</span>
                <span>{it.label}</span>
              </button>
            );
          })}
        </div>
        <div className="space-y-3">
          {shadows.map((sh) => {
            const done = matched.includes(sh.id);
            return (
              <button
                key={sh.id}
                disabled={done}
                onClick={() => tapShadow(sh.id)}
                className={`w-full h-18 py-2 rounded-2xl border-4 flex items-center justify-center cursor-pointer transition-all ${
                  done ? 'bg-emerald-100 border-emerald-400 scale-105' : 'bg-slate-200 border-slate-400 hover:bg-slate-300'
                }`}
              >
                <span className="text-4xl" style={{ filter: done ? 'none' : 'brightness(0)' }}>
                  {sh.emoji}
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
/* Bonus 5 - Colour By Letter                                                 */
/* -------------------------------------------------------------------------- */
const Bonus5ColourByLetter: React.FC<ActivityProps> = ({ onWin, onGood, onBad }) => {
  const tasks = [
    { letter: 'A', word: 'Apple', emoji: '🍎', colorName: 'Red', hex: '#ef4444' },
    { letter: 'B', word: 'Ball', emoji: '⚽', colorName: 'Blue', hex: '#3b82f6' },
    { letter: 'C', word: 'Cat', emoji: '🐱', colorName: 'Yellow', hex: '#facc15' },
    { letter: 'D', word: 'Dog', emoji: '🐶', colorName: 'Green', hex: '#22c55e' },
  ];
  const [step, setStep] = useState(0);
  const [painted, setPainted] = useState<Record<string, string>>({});
  const target = tasks[step];

  const tapCard = (letter: string) => {
    if (!target) return;
    if (letter === target.letter) {
      playPop();
      setPainted((p) => ({ ...p, [letter]: target.hex }));
      onGood(`Coloured ${letter} ${target.colorName}!`);
      if (step + 1 >= tasks.length) window.setTimeout(() => onWin('Beautiful Colouring!'), 600);
      else setStep(step + 1);
    } else {
      onBad(`Tap ${target.letter} for ${target.word}!`);
    }
  };

  return (
    <div className="card-3d rounded-[2rem] p-6 w-full max-w-lg mx-auto text-center">
      {target && (
        <div
          className="font-display font-bold text-2xl text-white px-5 py-2.5 rounded-2xl inline-block mb-5 shadow"
          style={{ backgroundColor: target.hex, color: target.colorName === 'Yellow' ? '#451a03' : '#fff' }}
        >
          Colour {target.letter} — {target.colorName}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        {tasks.map((t) => {
          const fill = painted[t.letter];
          return (
            <button
              key={t.letter}
              onClick={() => tapCard(t.letter)}
              className="h-32 rounded-3xl border-4 border-white shadow-md flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95"
              style={{ backgroundColor: fill || '#f1f5f9' }}
            >
              <span className="text-5xl">{t.emoji}</span>
              <span className={`font-display font-bold text-xl mt-1 ${fill && t.colorName !== 'Yellow' ? 'text-white' : 'text-slate-800'}`}>
                {t.letter} · {t.word}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bonus 6 - Big & Small Match (with SVG connecting lines!)                   */
/* -------------------------------------------------------------------------- */
const Bonus6BigSmall: React.FC<ActivityProps> = ({ onWin, onGood, onBad }) => {
  const bigs = ['A', 'B', 'C'];
  const smalls = ['c', 'a', 'b'];
  const [selectedBig, setSelectedBig] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Array<{ big: string; small: string }>>([]);

  const tapSmall = (sm: string) => {
    if (!selectedBig) {
      onBad('Tap a BIG letter first!');
      return;
    }
    if (selectedBig.toLowerCase() === sm) {
      playPop();
      const next = [...pairs, { big: selectedBig, small: sm }];
      setPairs(next);
      setSelectedBig(null);
      onGood(`${selectedBig} matches ${sm}!`);
      if (next.length >= 3) window.setTimeout(() => onWin('Big & Small Matched!'), 550);
    } else {
      onBad('Try Again!');
      setSelectedBig(null);
    }
  };

  const rowY = (idx: number) => 45 + idx * 84;

  return (
    <div className="card-3d rounded-[2rem] p-6 w-full max-w-md mx-auto text-center">
      <h3 className="font-display font-bold text-xl text-slate-800 mb-4">
        Match BIG with small!
      </h3>
      <div className="relative grid grid-cols-2 gap-16 items-center">
        {/* SVG Lines */}
        <svg className="pointer-events-none absolute inset-0 w-full h-full z-10" viewBox="0 0 300 258" preserveAspectRatio="none">
          {pairs.map((p) => {
            const bi = bigs.indexOf(p.big);
            const si = smalls.indexOf(p.small);
            return (
              <line
                key={p.big}
                x1="88"
                y1={rowY(bi)}
                x2="212"
                y2={rowY(si)}
                stroke="#10b981"
                strokeWidth="7"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        <div className="space-y-4">
          {bigs.map((b) => {
            const done = pairs.some((p) => p.big === b);
            const active = selectedBig === b;
            return (
              <button
                key={b}
                disabled={done}
                onClick={() => setSelectedBig(b)}
                className={`btn-3d w-full h-18 rounded-2xl font-display font-bold text-4xl ${
                  done ? 'btn-3d-green' : active ? 'btn-3d-gold ring-4 ring-amber-500' : 'btn-3d-sky'
                }`}
              >
                {b}
              </button>
            );
          })}
        </div>

        <div className="space-y-4">
          {smalls.map((s) => {
            const done = pairs.some((p) => p.small === s);
            return (
              <button
                key={s}
                disabled={done}
                onClick={() => tapSmall(s)}
                className={`btn-3d w-full h-18 rounded-2xl font-display font-bold text-4xl ${
                  done ? 'btn-3d-green' : 'btn-3d-pink'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bonus 7 - Circle Correct Picture (5 questions, green circle animation)     */
/* -------------------------------------------------------------------------- */
const Bonus7CirclePicture: React.FC<ActivityProps> = ({ onWin, onGood, onBad }) => {
  const qs = [
    { title: 'A for Apple', ans: '🍎', opts: ['🍎', '⚽', '🐱'] },
    { title: 'B for Ball', ans: '⚽', opts: ['🐶', '⚽', '🍎'] },
    { title: 'C for Cat', ans: '🐱', opts: ['🐱', '🐘', '🍇'] },
    { title: 'D for Dog', ans: '🐶', opts: ['🐟', '🪁', '🐶'] },
    { title: 'F for Fish', ans: '🐟', opts: ['🦁', '🐟', '🍦'] },
  ];
  const [idx, setIdx] = useState(0);
  const [circled, setCircled] = useState<string | null>(null);
  const q = qs[idx];

  const tap = (opt: string) => {
    if (circled) return;
    if (opt === q.ans) {
      playPop();
      setCircled(opt);
      onGood('Great Circle!');
      window.setTimeout(() => {
        setCircled(null);
        if (idx + 1 >= qs.length) onWin('All 5 Circled!');
        else setIdx(idx + 1);
      }, 750);
    } else {
      onBad('Try Again!');
    }
  };

  return (
    <div className="card-3d rounded-[2rem] p-6 w-full max-w-lg mx-auto text-center">
      <div className="text-sm font-bold text-slate-500 tabular-nums mb-1">{idx + 1} / {qs.length}</div>
      <h3 className="font-display text-3xl font-bold text-indigo-700 mb-6">{q.title}</h3>
      <div className="grid grid-cols-3 gap-4">
        {q.opts.map((opt) => (
          <button
            key={opt}
            onClick={() => tap(opt)}
            className="relative h-32 rounded-3xl bg-sky-50 border-4 border-white shadow-md flex items-center justify-center text-6xl cursor-pointer active:scale-95"
          >
            {opt}
            {circled === opt && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 110 110">
                <circle cx="55" cy="55" r="46" fill="none" stroke="#16a34a" strokeWidth="7" className="animate-draw-circle" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bonus 8 - Letter Puzzle (3 broken pieces to assemble full letter A)        */
/* -------------------------------------------------------------------------- */
const Bonus8Puzzle: React.FC<ActivityProps> = ({ onWin, onGood }) => {
  const [placed, setPlaced] = useState<string[]>([]);
  const pieces = [
    { id: 'left', label: 'Left Leg', color: '#ef4444' },
    { id: 'right', label: 'Right Leg', color: '#3b82f6' },
    { id: 'bar', label: 'Middle Bar', color: '#f59e0b' },
  ];

  const placePiece = (id: string) => {
    if (placed.includes(id)) return;
    playPop();
    const next = [...placed, id];
    setPlaced(next);
    onGood('Piece Fitted!');
    if (next.length >= 3) window.setTimeout(() => onWin('You Built Letter A!'), 650);
  };

  return (
    <div className="card-3d rounded-[2rem] p-6 w-full max-w-md mx-auto text-center">
      <h3 className="font-display text-2xl font-bold text-slate-800 mb-3">
        Tap all 3 pieces to build Letter A!
      </h3>
      <svg viewBox="0 0 200 180" className="w-52 h-48 mx-auto mb-5 bg-slate-50 rounded-3xl border-4 border-dashed border-slate-300">
        {/* Outline */}
        <line x1="100" y1="22" x2="38" y2="158" stroke="#cbd5e1" strokeWidth="22" strokeLinecap="round" strokeDasharray="10 8" />
        <line x1="100" y1="22" x2="162" y2="158" stroke="#cbd5e1" strokeWidth="22" strokeLinecap="round" strokeDasharray="10 8" />
        <line x1="60" y1="106" x2="140" y2="106" stroke="#cbd5e1" strokeWidth="20" strokeLinecap="round" strokeDasharray="8 8" />

        {/* Fitted Pieces */}
        {placed.includes('left') && (
          <line x1="100" y1="22" x2="38" y2="158" stroke="#ef4444" strokeWidth="24" strokeLinecap="round" />
        )}
        {placed.includes('right') && (
          <line x1="100" y1="22" x2="162" y2="158" stroke="#3b82f6" strokeWidth="24" strokeLinecap="round" />
        )}
        {placed.includes('bar') && (
          <line x1="60" y1="106" x2="140" y2="106" stroke="#f59e0b" strokeWidth="22" strokeLinecap="round" />
        )}
      </svg>

      <div className="grid grid-cols-3 gap-3">
        {pieces.map((p) => {
          const done = placed.includes(p.id);
          return (
            <button
              key={p.id}
              disabled={done}
              onClick={() => placePiece(p.id)}
              className={`btn-3d py-3 px-2 rounded-2xl font-display font-bold text-sm text-white ${done ? 'opacity-40' : ''}`}
              style={{ backgroundColor: p.color, boxShadow: '0 5px 0 rgba(15,23,42,0.2)' }}
            >
              {done ? '✓ Fit' : p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bonus 9 - Write a b c d e (tap in exact order)                             */
/* -------------------------------------------------------------------------- */
const Bonus9WriteAE: React.FC<ActivityProps> = ({ onWin, onGood, onBad }) => {
  const target = ['a', 'b', 'c', 'd', 'e'];
  const shuffled = ['d', 'b', 'e', 'a', 'c'];
  const [step, setStep] = useState(0);

  const tap = (ch: string) => {
    if (ch === target[step]) {
      playPop();
      const next = step + 1;
      setStep(next);
      onGood(`Great! ${ch}`);
      if (next >= target.length) window.setTimeout(() => onWin('You wrote a b c d e!'), 600);
    } else {
      onBad(`Tap "${target[step]}" next!`);
    }
  };

  return (
    <div className="card-3d rounded-[2rem] p-6 w-full max-w-lg mx-auto text-center">
      <h3 className="font-display text-2xl font-bold text-slate-800 mb-4">
        Tap letters in order: a → b → c → d → e
      </h3>
      <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6">
        {target.map((ch, i) => (
          <div
            key={ch}
            className={`w-14 h-16 sm:w-16 sm:h-20 rounded-2xl border-4 border-white shadow flex items-center justify-center font-display font-bold text-3xl sm:text-4xl ${
              i < step ? 'bg-emerald-400 text-white' : 'bg-slate-200 text-slate-400'
            }`}
          >
            {i < step ? ch : '_'}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {shuffled.map((ch) => {
          const used = target.indexOf(ch) < step;
          return (
            <button
              key={ch}
              disabled={used}
              onClick={() => tap(ch)}
              className={`btn-3d py-4 rounded-2xl font-display font-bold text-3xl ${
                used ? 'bg-slate-200 text-slate-400 opacity-50' : 'btn-3d-pink'
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bonus 10 - Letter Search (Find all 5 hidden B's)                           */
/* -------------------------------------------------------------------------- */
const Bonus10Search: React.FC<ActivityProps> = ({ onWin, onGood, onBad }) => {
  const grid = [
    'A', 'B', 'C', 'D', 'E',
    'F', 'G', 'B', 'H', 'I',
    'B', 'J', 'K', 'L', 'B',
    'M', 'N', 'O', 'B', 'P',
  ];
  const [found, setFound] = useState<number[]>([]);

  const tap = (ch: string, i: number) => {
    if (found.includes(i)) return;
    if (ch === 'B') {
      playPop();
      const next = [...found, i];
      setFound(next);
      onGood(`Found B ${next.length}/5!`);
      if (next.length >= 5) window.setTimeout(() => onWin('You Won the Trophy!'), 600);
    } else {
      onBad('Find letter B!');
    }
  };

  return (
    <div className="card-3d rounded-[2rem] p-5 w-full max-w-lg mx-auto text-center">
      <h3 className="font-display text-2xl font-bold text-slate-800 mb-1">
        Find all hidden <span className="text-blue-600">B</span> letters!
      </h3>
      <p className="text-sm font-bold text-slate-500 mb-4 tabular-nums">Found: {found.length} / 5</p>
      <div className="grid grid-cols-5 gap-2.5">
        {grid.map((ch, i) => {
          const hit = found.includes(i);
          return (
            <button
              key={i}
              onClick={() => tap(ch, i)}
              className={`btn-3d h-14 sm:h-16 rounded-2xl font-display font-bold text-2xl sm:text-3xl ${
                hit ? 'btn-3d-gold' : 'btn-3d-white text-slate-800'
              }`}
            >
              {hit ? '★' : ch}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* ABC Champion Certificate Screen                                            */
/* -------------------------------------------------------------------------- */
export const ChampionCertificate: React.FC<{ onClose: () => void; onHome: () => void }> = ({
  onClose,
  onHome,
}) => {
  useEffect(() => {
    playFanfare();
    speak('Congratulations! You are ABC Champion! Niazi School System!', 0.85, 1.1);
  }, []);

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-amber-200 via-yellow-100 to-orange-200 relative overflow-hidden">
      <ConfettiBurst count={65} />
      <div className="card-3d rounded-[2.5rem] max-w-2xl w-full p-6 sm:p-10 text-center border-8 border-amber-400 bg-white relative z-10 animate-pop-in">
        <div className="flex justify-center gap-2 mb-2">
          <Star className="w-9 h-9 text-amber-500 fill-amber-400" />
          <Award className="w-12 h-12 text-amber-600" />
          <Star className="w-9 h-9 text-amber-500 fill-amber-400" />
        </div>
        <h2 className="font-display text-4xl sm:text-5xl font-bold text-amber-600 title-3d-gold">
          ABC CHAMPION
        </h2>
        <p className="font-display text-xl sm:text-2xl font-bold text-indigo-900 mt-3 leading-snug">
          Congratulations! You are ABC Champion - NIAZI SCHOOL SYSTEM
        </p>

        <div className="flex justify-center my-4">
          <SkillFulBoy pose="trophy" size={160} />
        </div>

        <p className="font-bold text-slate-600 mb-6">
          Completed all 10 Bonus Workbook Activities · Skill&apos;s Academia School
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button onClick={() => window.print()} className="btn-3d btn-3d-sky px-5 py-3 rounded-2xl font-display font-bold flex items-center gap-2">
            <Printer className="w-5 h-5" /> Print
          </button>
          <button onClick={onClose} className="btn-3d btn-3d-white px-5 py-3 rounded-2xl font-display font-bold flex items-center gap-2">
            <ArrowLeft className="w-5 h-5" /> Bonus Zone
          </button>
          <button onClick={onHome} className="btn-3d btn-3d-green px-6 py-3 rounded-2xl font-display font-bold flex items-center gap-2">
            <Home className="w-5 h-5" /> Home
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Bonus Zone Hub + Active Activity Shell                                     */
/* -------------------------------------------------------------------------- */
export const BonusZone: React.FC<BonusZoneProps> = ({ progress, onCompleteBonus, onHome }) => {
  const [active, setActive] = useState<BonusConfig | null>(null);
  const [showCert, setShowCert] = useState(false);
  const [toast, setToast] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);

  const flash = (text: string, kind: 'good' | 'bad') => {
    setToast({ text, kind });
    if (kind === 'good') {
      playDing();
      speak('Super!', 0.95, 1.15);
    } else {
      playOops();
      speak('Try Again!', 0.9, 1.0);
    }
    window.setTimeout(() => setToast(null), 1100);
  };

  const handleWin = (id: number, msg?: string) => {
    playFanfare();
    speak(`Great Job! ${msg || ''}`, 0.9, 1.12);
    onCompleteBonus(id);
    const willHaveAll =
      new Set([...progress.completedBonuses, id]).size >= BONUS_ACTIVITIES.length;
    setActive(null);
    if (willHaveAll) {
      setShowCert(true);
    }
  };

  if (showCert) {
    return <ChampionCertificate onClose={() => setShowCert(false)} onHome={onHome} />;
  }

  return (
    <div
      className="min-h-screen w-full flex flex-col"
      style={{
        background: 'linear-gradient(180deg, #fef08a 0%, #fde68a 38%, #fbcfe8 78%, #ddd6fe 100%)',
      }}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white/90 backdrop-blur border-b-4 border-amber-200 shadow-sm">
        <button
          onClick={() => (active ? setActive(null) : onHome())}
          className="btn-3d btn-3d-white px-4 h-11 rounded-2xl font-display font-bold flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          {active ? 'All Bonus' : 'Home'}
        </button>

        <h1 className="font-display font-bold text-xl sm:text-2xl text-amber-800 truncate px-2">
          {active ? `${active.emoji} ${active.title}` : 'Bonus Workbook Zone'}
        </h1>

        <div className="flex items-center gap-1.5 bg-amber-100 px-3 py-1.5 rounded-xl font-display font-bold text-amber-900 tabular-nums">
          <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
          {progress.completedBonuses.length}/10
        </div>
      </header>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-pop-in pointer-events-none">
          <div className={`font-display font-bold text-xl px-6 py-2 rounded-2xl border-4 border-white shadow-xl ${toast.kind === 'good' ? 'bg-emerald-500 text-white' : 'bg-amber-400 text-slate-900'}`}>
            {toast.text}
          </div>
        </div>
      )}

      {!active ? (
        <main className="max-w-5xl w-full mx-auto p-4 sm:p-6 flex-1">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6 text-center sm:text-left">
            <SkillFulBoy pose={progress.completedBonuses.length === 10 ? 'trophy' : 'waving'} size={115} />
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-indigo-900">
                10 Fun Workbook Activities
              </h2>
              <p className="font-bold text-slate-700">
                Finish all 10 to unlock your ABC Champion Certificate!
              </p>
              {progress.completedBonuses.length === 10 && (
                <button
                  onClick={() => setShowCert(true)}
                  className="mt-2 btn-3d btn-3d-gold px-6 py-2.5 rounded-2xl font-display font-bold flex items-center gap-2 mx-auto sm:mx-0"
                >
                  <Award className="w-5 h-5" /> View ABC Champion Certificate
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {BONUS_ACTIVITIES.map((b) => {
              const done = progress.completedBonuses.includes(b.id);
              return (
                <button
                  key={b.id}
                  onClick={() => setActive(b)}
                  className="btn-3d rounded-3xl p-4 bg-white border-4 border-white shadow-lg flex flex-col items-center text-center relative"
                >
                  {done && (
                    <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-amber-300 border-2 border-white flex items-center justify-center shadow">
                      <Check className="w-5 h-5 text-amber-900 stroke-[3]" />
                    </span>
                  )}
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl mb-2 shadow-inner"
                    style={{ backgroundColor: `${b.color}22` }}
                  >
                    {b.emoji}
                  </div>
                  <div className="font-display font-bold text-sm text-slate-800 leading-tight">
                    {b.id}. {b.shortTitle}
                  </div>
                </button>
              );
            })}
          </div>
        </main>
      ) : (
        <main className="flex-1 flex flex-col items-center justify-center p-4">
          {active.id === 1 && <Bonus1Trace onWin={(m) => handleWin(1, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}
          {active.id === 2 && <Bonus2FindColour onWin={(m) => handleWin(2, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}
          {active.id === 3 && <Bonus3FillBlank onWin={(m) => handleWin(3, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}
          {active.id === 4 && <Bonus4ShadowMatch onWin={(m) => handleWin(4, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}
          {active.id === 5 && <Bonus5ColourByLetter onWin={(m) => handleWin(5, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}
          {active.id === 6 && <Bonus6BigSmall onWin={(m) => handleWin(6, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}
          {active.id === 7 && <Bonus7CirclePicture onWin={(m) => handleWin(7, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}
          {active.id === 8 && <Bonus8Puzzle onWin={(m) => handleWin(8, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}
          {active.id === 9 && <Bonus9WriteAE onWin={(m) => handleWin(9, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}
          {active.id === 10 && <Bonus10Search onWin={(m) => handleWin(10, m)} onGood={(m) => flash(m, 'good')} onBad={(m) => flash(m, 'bad')} />}

          <div className="mt-4">
            <SkillFulBoy pose="idle" size={88} />
          </div>
        </main>
      )}
    </div>
  );
};
