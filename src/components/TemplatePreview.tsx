/**
 * Cartomancer - Template Preview Scenes
 * ----------------------------------------------------------------------------
 * Hand-drawn miniature cartography for the template gallery, rendered as inline
 * SVG so previews stay crisp at any size and need no bitmap assets. Each scene
 * is a *suggestion* of the loaded project's character, not the live render.
 */

import React from 'react';
import { TemplateSceneKind } from '../data/templates';

interface SceneProps {
  kind: TemplateSceneKind;
}

const SHEET = { x: 10, y: 10, w: 220, h: 132 };

/** Dotted "compass tick" frame shared by every scene. */
const SheetFrame: React.FC = () => (
  <g>
    <rect
      x={SHEET.x}
      y={SHEET.y}
      width={SHEET.w}
      height={SHEET.h}
      fill="none"
      stroke="rgba(74, 52, 26, 0.35)"
      strokeWidth="0.8"
      strokeDasharray="1.5 4"
      strokeLinecap="round"
    />
    <rect
      x={SHEET.x + 4}
      y={SHEET.y + 4}
      width={SHEET.w - 8}
      height={SHEET.h - 8}
      fill="none"
      stroke="rgba(74, 52, 26, 0.16)"
      strokeWidth="0.6"
    />
  </g>
);

/** Tiny rosette in the corner of the sheet. */
const CompassRose: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity="0.78">
    <circle r="9" fill="none" stroke="#7a5a2e" strokeWidth="0.7" />
    <circle r="5.4" fill="none" stroke="#7a5a2e" strokeWidth="0.5" strokeDasharray="1 2" />
    <path d="M0 -10 L2.4 -1.6 L10 0 L2.4 1.6 L0 10 L-2.4 1.6 L-10 0 L-2.4 -1.6 Z" fill="#7a5a2e" />
    <path d="M0 -10 L2.4 -1.6 L0 0 Z" fill="#b98a5a" />
  </g>
);

/** Little mountain chain drawn as overlapping fresnel triangles. */
const MountainRange: React.FC<{ points: Array<[number, number, number?]> }> = ({ points }) =>
  points.map(([x, y, scale = 1], index) => (
    <g key={index} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-11 6 L0 -9 L11 6 Z" fill="#8c7a5c" stroke="#6b5a3e" strokeWidth="0.7" />
      <path d="M0 -9 L4 -2 L-2.5 0 Z" fill="#efe6d2" opacity="0.9" />
      <path d="M-3.4 2.6 L3.4 2.6 L7 6 L-7 6 Z" fill="rgba(0,0,0,0.12)" />
    </g>
  ));

const Tree: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle r="3.2" fill="#4f7a3a" />
    <circle r="2.1" cx="-1.3" cy="-1.1" fill="#6f9a54" />
  </g>
);

const Castle: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-4.5" y="-5" width="9" height="7" fill="#8c5a3c" stroke="#5f3a24" strokeWidth="0.6" />
    <path d="M-4.5 -5 L-4.5 -8 L-2.5 -8 L-2.5 -5.6 L-1 -5.6 L-1 -8 L1.6 -8 L1.6 -5.6 L3.2 -5.6 L3.2 -8 L5 -8 L5 -5 L4.5 -5 Z" fill="#a06a44" stroke="#5f3a24" strokeWidth="0.5" />
    <rect x="-1" y="-2.6" width="2" height="2.6" fill="#3a2416" />
  </g>
);

const River: React.FC<{ d: string; color: string; width?: number }> = ({ d, color, width = 2.2 }) => (
  <g>
    <path d={d} fill="none" stroke={color} strokeWidth={width + 1.4} opacity="0.35" strokeLinecap="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
  </g>
);

const Road: React.FC<{ d: string }> = ({ d }) => (
  <path
    d={d}
    fill="none"
    stroke="#7a5a2e"
    strokeWidth="1.6"
    strokeDasharray="3 2.6"
    strokeLinecap="round"
    opacity="0.85"
  />
);

const HeartlandScene: React.FC = () => (
  <svg viewBox="0 0 240 152" className="block w-full h-full" role="img" aria-label="A green heartland with a lake and young mountains">
    <defs>
      <radialGradient id="tp-heart-water" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stopColor="#9fd0c2" />
        <stop offset="100%" stopColor="#6ba89a" />
      </radialGradient>
      <linearGradient id="tp-heart-land" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8fb367" />
        <stop offset="100%" stopColor="#6f9a54" />
      </linearGradient>
    </defs>
    <rect width="240" height="152" fill="#e9ddc0" />
    <rect width="240" height="152" fill="url(#tp-heart-land)" opacity="0.16" />
    <SheetFrame />
    {/* Landmass */}
    <path
      d="M38 96 C30 74 46 50 72 44 C96 38 112 24 138 30 C166 36 186 26 204 42 C220 56 214 78 202 92 C190 108 168 118 146 116 C124 114 108 128 84 120 C60 112 46 112 38 96 Z"
      fill="url(#tp-heart-land)"
      stroke="#4f6f3a"
      strokeWidth="1.4"
    />
    <path
      d="M38 96 C30 74 46 50 72 44 C96 38 112 24 138 30 C166 36 186 26 204 42 C220 56 214 78 202 92"
      fill="none"
      stroke="#f4ecd6"
      strokeWidth="2"
      opacity="0.7"
    />
    {/* Lake */}
    <ellipse cx="150" cy="84" rx="21" ry="13" fill="url(#tp-heart-water)" stroke="#4d7d73" strokeWidth="1" />
    <River d="M150 40 C152 54 146 62 150 70" color="#5fa89c" width={1.8} />
    <River d="M196 96 C182 94 170 96 162 92" color="#5fa89c" width={1.6} />
    <River d="M128 84 C116 96 104 104 92 112" color="#5fa89c" width={1.6} />
    <Road d="M64 78 C84 70 104 78 122 76 M170 102 C182 110 196 108 206 100" />
    <MountainRange points={[[70, 60, 0.8], [86, 52, 1], [100, 60, 0.7], [56, 70, 0.6]]} />
    <Tree x={112} y={62} scale={0.9} />
    <Tree x={122} y={70} />
    <Tree x={132} y={60} scale={0.8} />
    <Tree x={84} y={96} />
    <Tree x={94} y={102} scale={0.8} />
    <Tree x={178} y={74} />
    <Tree x={188} y={82} scale={0.8} />
    <Castle x={150} y={112} />
    <CompassRose x={48} y={128} scale={0.66} />
  </svg>
);

const SteppeScene: React.FC = () => (
  <svg viewBox="0 0 240 152" className="block w-full h-full" role="img" aria-label="Sunlit amber plains with a mesa and a dusty road">
    <defs>
      <linearGradient id="tp-steppe-land" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e3c47f" />
        <stop offset="100%" stopColor="#cfa45f" />
      </linearGradient>
      <linearGradient id="tp-steppe-mesa" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#b5593e" />
        <stop offset="100%" stopColor="#93412c" />
      </linearGradient>
    </defs>
    <rect width="240" height="152" fill="#ecdfc0" />
    <rect width="240" height="152" fill="url(#tp-steppe-land)" opacity="0.28" />
    <SheetFrame />
    <path
      d="M30 84 C44 58 78 46 108 48 C140 50 166 38 194 50 C216 60 220 84 206 100 C190 118 156 122 128 120 C98 118 74 128 54 114 C40 104 24 98 30 84 Z"
      fill="url(#tp-steppe-land)"
      stroke="#a97f3f"
      strokeWidth="1.3"
    />
    {/* River ribbon */}
    <River d="M196 60 C186 74 190 86 180 94 C170 102 162 100 154 108" color="#a9865a" width={2} />
    {/* Mesa */}
    <g transform="translate(112 74)">
      <path d="M-22 10 L-16 -8 L-4 -14 L12 -12 L20 -2 L24 10 Z" fill="url(#tp-steppe-mesa)" stroke="#7c3322" strokeWidth="1" />
      <path d="M-16 -8 L-10 -10 L-9 -4 L-14 2 Z" fill="#d98a63" opacity="0.8" />
      <path d="M12 -12 L18 -8 L20 -2 L10 -3 Z" fill="#7c3322" opacity="0.5" />
      <path d="M-22 10 L-6 6 L6 8 L24 10" fill="none" stroke="#7c3322" strokeWidth="0.7" opacity="0.6" />
    </g>
    {/* Shrubs */}
    <g fill="#8a9a5b">
      <circle cx="66" cy="92" r="2.6" />
      <circle cx="74" cy="98" r="1.8" />
      <circle cx="170" cy="90" r="2.4" />
      <circle cx="62" cy="66" r="1.8" />
      <circle cx="150" cy="118" r="2.2" />
    </g>
    <Road d="M40 120 C78 116 96 92 122 90 C150 88 168 74 196 72" />
    <Castle x={196} y={72} />
    <CompassRose x={210} y={128} scale={0.62} />
  </svg>
);

const SunderedScene: React.FC = () => (
  <svg viewBox="0 0 240 152" className="block w-full h-full" role="img" aria-label="Teal sea with a mountain spine and jagged islands">
    <defs>
      <linearGradient id="tp-sundered-sea" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#4f9a95" />
        <stop offset="100%" stopColor="#3d7f7b" />
      </linearGradient>
      <linearGradient id="tp-sundered-land" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6fa763" />
        <stop offset="100%" stopColor="#527f4b" />
      </linearGradient>
    </defs>
    <rect width="240" height="152" fill="url(#tp-sundered-sea)" />
    <g opacity="0.22" stroke="#e8f5ef">
      {[24, 46, 68, 90, 112, 134].map((y) => (
        <path key={y} d={`M${SHEET.x + 6} ${y} q 8 -3 16 0 t 16 0 t 16 0`} fill="none" strokeWidth="0.8" />
      ))}
    </g>
    <SheetFrame />
    <path
      d="M40 70 C48 48 70 36 96 40 C112 24 140 22 158 34 C182 32 200 46 202 66 C214 74 212 94 196 102 C184 118 156 122 136 112 C116 126 88 122 72 108 C50 102 32 88 40 70 Z"
      fill="url(#tp-sundered-land)"
      stroke="#3a5c38"
      strokeWidth="1.3"
    />
    <MountainRange
      points={[[78, 62, 0.9], [96, 52, 1.1], [114, 58, 1.2], [134, 50, 1], [152, 58, 1.1], [170, 50, 0.9], [188, 62, 0.8]]}
    />
    <path d="M96 40 C106 30 122 32 128 42 C120 50 104 50 96 40 Z" fill="#eef2e6" opacity="0.85" stroke="#b9c8b4" strokeWidth="0.7" />
    <River d="M120 74 C118 86 126 96 122 108" color="#8fd0cb" width={1.8} />
    <River d="M78 70 C70 78 64 88 56 94" color="#8fd0cb" width={1.5} />
    <Road d="M62 90 C86 86 108 92 130 88 C150 84 170 90 188 84" />
    <Castle x={130} y={86} />
    <Tree x={92} y={88} />
    <Tree x={102} y={96} scale={0.8} />
    <Tree x={170} y={84} scale={0.8} />
    <CompassRose x={212} y={30} scale={0.6} />
  </svg>
);

const BlankScene: React.FC = () => (
  <svg viewBox="0 0 240 152" className="block w-full h-full" role="img" aria-label="A pristine blank parchment sheet">
    <defs>
      <linearGradient id="tp-blank" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f7edd2" />
        <stop offset="100%" stopColor="#eadcb9" />
      </linearGradient>
    </defs>
    <rect width="240" height="152" fill="url(#tp-blank)" />
    <g opacity="0.35">
      {Array.from({ length: 7 }).map((_, row) =>
        Array.from({ length: 11 }).map((__, col) => (
          <circle key={`${row}-${col}`} cx={24 + col * 19} cy={26 + row * 17} r="0.8" fill="#a98f5e" />
        ))
      )}
    </g>
    <rect
      x="30"
      y="20"
      width="180"
      height="112"
      fill="none"
      stroke="#a98f5e"
      strokeWidth="1"
      strokeDasharray="4 5"
      strokeLinecap="round"
    />
    <g transform="translate(120 76)" opacity="0.65">
      <path d="M0 -12 L3.4 -3.4 L12 0 L3.4 3.4 L0 12 L-3.4 3.4 L-12 0 L-3.4 -3.4 Z" fill="#b98a5a" />
      <circle r="2.6" fill="#f7edd2" />
    </g>
    <CompassRose x={196} y={116} scale={0.5} />
  </svg>
);

const SCENES: Record<TemplateSceneKind, React.FC> = {
  heartland: HeartlandScene,
  steppe: SteppeScene,
  sundered: SunderedScene,
  blank: BlankScene,
};

export const TemplatePreview: React.FC<SceneProps> = React.memo(({ kind }) => {
  const Scene = SCENES[kind] ?? SunderedScene;
  return (
    <div className="cm-template-preview relative w-full overflow-hidden rounded-[10px] border border-[rgba(74,52,26,0.25)] shadow-[inset_0_1px_3px_rgba(60,40,16,0.25)]">
      <div className="absolute inset-0 scale-[1.03]">
        <Scene />
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-[10px] ring-1 ring-inset ring-[rgba(255,248,230,0.35)]" />
    </div>
  );
});
