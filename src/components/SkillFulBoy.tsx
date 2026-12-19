import React from 'react';
import { HeroPose } from '../types';

interface SkillFulBoyProps {
  pose?: HeroPose;
  size?: number;
  className?: string;
}

/**
 * SkillFul Boy — Consistent Montessori mascot drawn strictly in SVG.
 * Identical face, fluffy curly dark hair, teal t-shirt, blue denim overalls
 * with orange buttons & chest pocket, and dark rounded shoes across every stage.
 * Only arm/leg pose and subtle motion change.
 */
export const SkillFulBoy: React.FC<SkillFulBoyProps> = ({
  pose = 'idle',
  size = 140,
  className = '',
}) => {
  const animClass =
    pose === 'jumping'
      ? 'animate-hero-jump'
      : pose === 'running'
        ? 'animate-hero-run'
        : pose === 'celebrating' || pose === 'trophy'
          ? 'animate-hero-jump'
          : pose === 'oops'
            ? 'animate-hero-wiggle'
            : 'animate-float-slow';

  const leftArmTransform =
    pose === 'waving'
      ? 'rotate(-118 43 102)'
      : pose === 'celebrating'
        ? 'rotate(-128 43 102)'
        : pose === 'catching'
          ? 'rotate(-55 43 102)'
          : pose === 'jumping'
            ? 'rotate(-100 43 102)'
            : pose === 'running'
              ? 'rotate(28 43 102)'
              : pose === 'trophy'
                ? 'rotate(-75 43 102)'
                : pose === 'oops'
                  ? 'rotate(-20 43 102)'
                  : 'rotate(8 43 102)';

  const rightArmTransform =
    pose === 'celebrating'
      ? 'rotate(128 97 102)'
      : pose === 'catching'
        ? 'rotate(55 97 102)'
        : pose === 'jumping'
          ? 'rotate(100 97 102)'
          : pose === 'running'
            ? 'rotate(-32 97 102)'
            : pose === 'trophy'
              ? 'rotate(82 97 102)'
              : pose === 'waving'
                ? 'rotate(12 97 102)'
                : pose === 'oops'
                  ? 'rotate(20 97 102)'
                  : 'rotate(-8 97 102)';

  const leftLegTransform =
    pose === 'running'
      ? 'rotate(-18 58 148)'
      : pose === 'jumping' || pose === 'celebrating'
        ? 'rotate(-12 58 148)'
        : 'rotate(0 58 148)';

  const rightLegTransform =
    pose === 'running'
      ? 'rotate(20 82 148)'
      : pose === 'jumping' || pose === 'celebrating'
        ? 'rotate(12 82 148)'
        : 'rotate(0 82 148)';

  const eyeShiftY = pose === 'oops' ? 1 : 0;

  return (
    <div
      className={`inline-flex flex-col items-center justify-end pointer-events-none select-none ${className}`}
      style={{ width: size, height: Math.round(size * 1.28) }}
      aria-label="SkillFul Boy"
    >
      <svg
        viewBox="0 0 140 182"
        className={`w-full h-full overflow-visible ${animClass}`}
        style={{ filter: 'drop-shadow(0 8px 10px rgba(15, 23, 42, 0.22))' }}
      >
        {/* Ground shadow (only visible nicely for grounded poses) */}
        <ellipse
          cx="70"
          cy="173"
          rx={pose === 'jumping' ? 24 : 34}
          ry={pose === 'jumping' ? 4 : 6}
          fill="rgba(15,23,42,0.18)"
        />

        {/* Optional Trophy for Champion Certificate */}
        {pose === 'trophy' && (
          <g transform="translate(88 46) rotate(8)">
            <rect x="13" y="34" width="12" height="10" rx="2" fill="#92400e" />
            <rect x="8" y="42" width="22" height="7" rx="2" fill="#b45309" />
            <path d="M5 10 Q0 10 0 18 Q0 26 9 26" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M33 10 Q38 10 38 18 Q38 26 29 26" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M6 6 H32 V18 C32 28 26 35 19 35 C12 35 6 28 6 18 Z" fill="#facc15" stroke="#b45309" strokeWidth="2" />
            <path d="M12 10 H16 V22 C16 26 14 28 12 24 Z" fill="#fef08a" opacity="0.85" />
            <text x="19" y="24" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#92400e">★</text>
          </g>
        )}

        {/* BACK HAIR CURLS (fluffy dark black-brown curls) */}
        <g fill="#1c1917">
          <circle cx="32" cy="54" r="14" />
          <circle cx="108" cy="54" r="14" />
          <circle cx="28" cy="40" r="12" />
          <circle cx="112" cy="40" r="12" />
          <circle cx="38" cy="27" r="13" />
          <circle cx="102" cy="27" r="13" />
          <circle cx="54" cy="18" r="14" />
          <circle cx="86" cy="18" r="14" />
          <circle cx="70" cy="15" r="15" />
          <circle cx="36" cy="68" r="11" />
          <circle cx="104" cy="68" r="11" />
        </g>

        {/* LEGS & SHOES (Denim cuffed pants + dark rounded shoes) */}
        <g transform={leftLegTransform}>
          <rect x="48" y="138" width="19" height="24" rx="5" fill="#2f6a96" stroke="#1e3a5f" strokeWidth="1.8" />
          <rect x="46" y="155" width="23" height="6" rx="2.5" fill="#4685b3" stroke="#1e3a5f" strokeWidth="1.5" />
          {/* Left Shoe */}
          <path d="M43 163 C43 158 67 158 67 165 L67 169 C67 171 42 171 40 169 C38 167 40 163 43 163 Z" fill="#2d3138" stroke="#181b20" strokeWidth="1.6" />
          <ellipse cx="48" cy="164" rx="4" ry="1.8" fill="#525866" opacity="0.7" />
        </g>

        <g transform={rightLegTransform}>
          <rect x="73" y="138" width="19" height="24" rx="5" fill="#2f6a96" stroke="#1e3a5f" strokeWidth="1.8" />
          <rect x="71" y="155" width="23" height="6" rx="2.5" fill="#4685b3" stroke="#1e3a5f" strokeWidth="1.5" />
          {/* Right Shoe */}
          <path d="M73 165 C73 158 97 158 97 163 C100 163 102 167 100 169 C98 171 73 171 73 169 Z" fill="#2d3138" stroke="#181b20" strokeWidth="1.6" />
          <ellipse cx="92" cy="164" rx="4" ry="1.8" fill="#525866" opacity="0.7" />
        </g>

        {/* LEFT ARM (Teal sleeve + warm skin arm & hand) */}
        <g transform={leftArmTransform}>
          <rect x="27" y="96" width="18" height="28" rx="9" fill="#f7c8a5" stroke="#c88d67" strokeWidth="1.6" />
          <circle cx="36" cy="126" r="8" fill="#f7c8a5" stroke="#c88d67" strokeWidth="1.6" />
          <path d="M46 95 C38 92 26 98 25 107 L43 111 Z" fill="#4fa4b3" stroke="#2c6f7c" strokeWidth="1.8" />
        </g>

        {/* RIGHT ARM */}
        <g transform={rightArmTransform}>
          <rect x="95" y="96" width="18" height="28" rx="9" fill="#f7c8a5" stroke="#c88d67" strokeWidth="1.6" />
          <circle cx="104" cy="126" r="8" fill="#f7c8a5" stroke="#c88d67" strokeWidth="1.6" />
          <path d="M94 95 C102 92 114 98 115 107 L97 111 Z" fill="#4fa4b3" stroke="#2c6f7c" strokeWidth="1.8" />
        </g>

        {/* TORSO — TEAL T-SHIRT */}
        <rect x="44" y="92" width="52" height="36" rx="12" fill="#4fa4b3" stroke="#2c6f7c" strokeWidth="1.8" />
        {/* Neckline */}
        <path d="M58 92 Q70 101 82 92" fill="#f7c8a5" stroke="#c88d67" strokeWidth="1.5" />

        {/* BLUE DENIM OVERALLS */}
        <path
          d="M46 112 L94 112 L96 140 C96 145 90 147 84 147 L56 147 C50 147 44 145 44 140 Z"
          fill="#3574a4"
          stroke="#1e3a5f"
          strokeWidth="1.9"
        />
        {/* Overall Bib */}
        <rect x="53" y="101" width="34" height="24" rx="5" fill="#3b7fb2" stroke="#1e3a5f" strokeWidth="1.8" />
        {/* Shoulder Straps */}
        <rect x="52" y="90" width="9" height="19" rx="3" fill="#3574a4" stroke="#1e3a5f" strokeWidth="1.6" />
        <rect x="79" y="90" width="9" height="19" rx="3" fill="#3574a4" stroke="#1e3a5f" strokeWidth="1.6" />
        {/* Orange/Amber Overall Buttons */}
        <circle cx="56.5" cy="108" r="3.8" fill="#e68a3e" stroke="#7c3a10" strokeWidth="1.3" />
        <circle cx="83.5" cy="108" r="3.8" fill="#e68a3e" stroke="#7c3a10" strokeWidth="1.3" />
        <circle cx="56.5" cy="108" r="1.2" fill="#7c3a10" opacity="0.6" />
        <circle cx="83.5" cy="108" r="1.2" fill="#7c3a10" opacity="0.6" />
        {/* Front Chest Pocket */}
        <path d="M61 114 H79 V124 C79 127 70 129 70 129 C70 129 61 127 61 124 Z" fill="#2f6a96" stroke="#1e3a5f" strokeWidth="1.4" />
        <line x1="62" y1="117" x2="78" y2="117" stroke="#93c5fd" strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
        {/* Stitching accent */}
        <path d="M47 132 H93" stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 2.5" opacity="0.55" />

        {/* NECK */}
        <rect x="63" y="84" width="14" height="11" rx="4" fill="#f1b993" />

        {/* EARS */}
        <circle cx="33" cy="60" r="8" fill="#f5c09b" stroke="#c88d67" strokeWidth="1.6" />
        <circle cx="33" cy="60" r="4" fill="#e39d78" opacity="0.6" />
        <circle cx="107" cy="60" r="8" fill="#f5c09b" stroke="#c88d67" strokeWidth="1.6" />
        <circle cx="107" cy="60" r="4" fill="#e39d78" opacity="0.6" />

        {/* FACE (Round joyful toddler/KG face) */}
        <path
          d="M35 55 C35 30 50 22 70 22 C90 22 105 30 105 55 C105 78 90 92 70 92 C50 92 35 78 35 55 Z"
          fill="#fbd2b1"
          stroke="#c88d67"
          strokeWidth="1.9"
        />

        {/* FRONT HAIR CURLS (hugging forehead with soft curls) */}
        <g fill="#221e1c">
          <circle cx="43" cy="34" r="10" />
          <circle cx="57" cy="26" r="11" />
          <circle cx="72" cy="24" r="11.5" />
          <circle cx="88" cy="27" r="11" />
          <circle cx="99" cy="36" r="10" />
          <circle cx="48" cy="22" r="8" />
          <circle cx="80" cy="18" r="8" />
          <circle cx="63" cy="19" r="9" />
          {/* Curl highlights */}
          <path d="M51 22 C54 19 60 19 62 22" fill="none" stroke="#4b4541" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M74 20 C78 17 84 18 86 22" fill="none" stroke="#4b4541" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M38 38 C36 42 38 46 41 47" fill="none" stroke="#4b4541" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M101 38 C103 42 101 46 98 47" fill="none" stroke="#4b4541" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="38" cy="46" r="7" />
          <circle cx="102" cy="46" r="7" />
        </g>

        {/* EYEBROWS */}
        <path
          d={pose === 'oops' ? 'M47 46 Q54 49 60 46' : 'M47 45 Q54 41 60 44'}
          fill="none"
          stroke="#2c2420"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d={pose === 'oops' ? 'M80 46 Q86 49 93 46' : 'M80 44 Q86 41 93 45'}
          fill="none"
          stroke="#2c2420"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* BIG SMILING EYES */}
        <g transform={`translate(0 ${eyeShiftY})`}>
          {/* Left Eye */}
          <ellipse cx="54" cy="57" rx="8.5" ry="9.5" fill="#fff" stroke="#3b2f2a" strokeWidth="1.4" />
          <circle cx="55.5" cy="58" r="6" fill="#4a2e1b" />
          <circle cx="55.8" cy="58" r="3.4" fill="#1c120d" />
          <circle cx="58" cy="54.8" r="2.3" fill="#fff" />
          <circle cx="53.5" cy="60.5" r="1.1" fill="#fff" opacity="0.85" />
          {/* Right Eye */}
          <ellipse cx="86" cy="57" rx="8.5" ry="9.5" fill="#fff" stroke="#3b2f2a" strokeWidth="1.4" />
          <circle cx="84.5" cy="58" r="6" fill="#4a2e1b" />
          <circle cx="84.2" cy="58" r="3.4" fill="#1c120d" />
          <circle cx="87" cy="54.8" r="2.3" fill="#fff" />
          <circle cx="82.5" cy="60.5" r="1.1" fill="#fff" opacity="0.85" />
        </g>

        {/* ROSY CHEEKS */}
        <ellipse cx="44" cy="69" rx="7.5" ry="4.5" fill="#f472b6" opacity="0.34" />
        <ellipse cx="96" cy="69" rx="7.5" ry="4.5" fill="#f472b6" opacity="0.34" />

        {/* CUTE BUTTON NOSE */}
        <path d="M67 66 Q70 70 73 66" fill="none" stroke="#c8835b" strokeWidth="2.1" strokeLinecap="round" />

        {/* FRIENDLY SMILE (Same joyful face, tiny gentle 'o' only on oops) */}
        {pose === 'oops' ? (
          <ellipse cx="70" cy="77.5" rx="6.5" ry="5" fill="#9f1239" stroke="#7f1d1d" strokeWidth="1.3" />
        ) : (
          <g>
            <path
              d="M55 72 Q70 86 85 72 Q70 74.5 55 72 Z"
              fill="#b91c3c"
              stroke="#7f1d1d"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Upper teeth */}
            <path d="M58 73 Q70 77.5 82 73 Q70 74 58 73 Z" fill="#ffffff" />
            {/* Happy pink tongue */}
            <ellipse cx="70" cy="80" rx="6" ry="3.2" fill="#fb7185" />
          </g>
        )}
      </svg>
    </div>
  );
};
