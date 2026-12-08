/**
 * Cartomancer Fantasy Map Maker - Realm Template Gallery
 * ----------------------------------------------------------------------------
 * Each template pairs the *project data* it loads (untouched by the UI pass)
 * with presentation metadata for the gallery: an evocative name, a flavor line,
 * palette chips and a hand-drawn miniature map scene rendered in JSX.
 */

import { MapProject } from '../types';

export type TemplateSceneKind = 'heartland' | 'steppe' | 'sundered' | 'blank';
export type TemplateCategory = 'classic' | 'verdant' | 'arid' | 'blank';

export interface TemplatePaletteChip {
  color: string;
  label: string;
}

export interface TemplatePresentation {
  /** Gallery headline. */
  name: string;
  /** Italic storybook kicker above the name. */
  kicker: string;
  /** Short, inviting description. */
  description: string;
  /** Which miniature scene to draw in the preview card. */
  scene: TemplateSceneKind;
  /** Starting water colours (mirrors project data so chips stay truthful). */
  palette: TemplatePaletteChip[];
  /** Small feature tags. */
  tags: string[];
  /** Call-to-action label under the description. */
  action: string;
  /** Optional ribbon. */
  badge?: string;
}

export interface RealmTemplate {
  key: string;
  presentation: TemplatePresentation;
  project: Partial<MapProject>;
}

export const TEMPLATE_PRESENTATIONS: Record<string, TemplatePresentation> = {
  mythic_realm: {
    name: 'The Sundered Realm',
    kicker: 'Mythic Continents',
    description:
      'Glacial reaches, a diagonal mountain spine, lush heartlands and sun-scorched canyons — threaded with rivers, roads and four heraldic labels.',
    scene: 'sundered',
    palette: [
      { color: '#497e7c', label: 'Lagoon shallows' },
      { color: '#152d2c', label: 'Deep water' },
      { color: '#4a7c3a', label: 'Heartland green' },
      { color: '#d4a259', label: 'Canyon sand' },
    ],
    tags: ['Rivers', 'Roads', 'Labels', 'Stamps'],
    action: 'Unroll This Realm',
    badge: 'Signature',
  },
  verdant_reach: {
    name: 'The Verdant Reach',
    kicker: 'Green & Gentle',
    description:
      'A soft green heartland ringed by young mountains, opening onto a bright lake — a warm welcome for your first kingdom.',
    scene: 'heartland',
    palette: [
      { color: '#7fb6a8', label: 'Lake teal' },
      { color: '#6f9a54', label: 'Meadow' },
      { color: '#9c7b52', label: 'Highland rock' },
      { color: '#e8d9b0', label: 'Parchment' },
    ],
    tags: ['Lake', 'Forest', 'Settlement'],
    action: 'Unroll This Realm',
    badge: 'Beginner friendly',
  },
  amber_marches: {
    name: 'The Amber Marches',
    kicker: 'Sun-Drenched Steppe',
    description:
      'Wide golden plains and a lone mesa, crossed by a dusty trade road — the frontier life of caravans, forts and watch-fires.',
    scene: 'steppe',
    palette: [
      { color: '#b98a5a', label: 'Clay river' },
      { color: '#d9b56a', label: 'Amber plain' },
      { color: '#a0432f', label: 'Mesa rock' },
      { color: '#8a9a5b', label: 'Scrub sage' },
    ],
    tags: ['Road', 'Mesa', 'Fort'],
    action: 'Unroll This Realm',
  },
  blank_canvas: {
    name: 'A Fresh Sheet',
    kicker: 'Uncharted',
    description:
      'Not a single mark — just a clean parchment and a fresh pot of ink, waiting for the first coastline you dare to draw.',
    scene: 'blank',
    palette: [
      { color: '#f1e2bf', label: 'Parchment' },
      { color: '#c9b28a', label: 'Warm grain' },
      { color: '#497e7c', label: 'Water' },
    ],
    tags: ['Blank', 'Your rules'],
    action: 'Begin With Nothing',
  },
  blank: {
    name: 'A Fresh Sheet',
    kicker: 'Uncharted',
    description:
      'Not a single mark — just a clean parchment and a fresh pot of ink, waiting for the first coastline you dare to draw.',
    scene: 'blank',
    palette: [
      { color: '#f1e2bf', label: 'Parchment' },
      { color: '#c9b28a', label: 'Warm grain' },
      { color: '#497e7c', label: 'Water' },
    ],
    tags: ['Blank', 'Your rules'],
    action: 'Begin With Nothing',
  },
};

/** Display order for the gallery (blank always last). */
export const TEMPLATE_GALLERY_ORDER: string[] = [
  'mythic_realm',
  'verdant_reach',
  'amber_marches',
  'blank_canvas',
];

/** Renders a value as a CSS colour string, falling back to a warm default. */
const colorOr = (value: string | undefined, fallback: string): string => value || fallback;

export const TEMPLATES: Record<
  string,
  {
    name: string;
    description: string;
    previewColor: string;
    presentation: TemplatePresentation;
    project: Partial<MapProject>;
  }
> = {
  /* ------------------------------------------------------------------ */
  /* Signature realm — preserves the original demo project data intact.  */
  /* ------------------------------------------------------------------ */
  mythic_realm: {
    name: TEMPLATE_PRESENTATIONS.mythic_realm.name,
    description: TEMPLATE_PRESENTATIONS.mythic_realm.description,
    previewColor: '#1d4845',
    presentation: TEMPLATE_PRESENTATIONS.mythic_realm,
    project: {
      name: 'Chronicles of the Sundered Realm',
      waterDeepColor: '#152d2c',
      waterShallowColor: '#497e7c',
      stamps: [],
      paths: [
        // River 1: Heartlands Great River flowing from mountain spine to eastern sea
        {
          id: 'p_river_heartland',
          style: 'river',
          width: 10,
          color: '#55b5b0',
          opacity: 0.95,
          smoothed: true,
          points: [
            { x: 520, y: 320 },
            { x: 540, y: 380 },
            { x: 550, y: 450 },
            { x: 600, y: 490 },
            { x: 700, y: 500 },
            { x: 820, y: 505 },
            { x: 920, y: 515 },
          ],
        },
        // River 2: Glacial melt river from northern peaks
        {
          id: 'p_river_glacial',
          style: 'river',
          width: 8,
          color: '#76d1cc',
          opacity: 0.95,
          smoothed: true,
          points: [
            { x: 520, y: 220 },
            { x: 440, y: 250 },
            { x: 360, y: 280 },
            { x: 280, y: 290 },
            { x: 210, y: 300 },
          ],
        },
        // River 3: Southern canyon oasis fork
        {
          id: 'p_river_south',
          style: 'river',
          width: 7,
          color: '#55b5b0',
          opacity: 0.9,
          smoothed: true,
          points: [
            { x: 640, y: 510 },
            { x: 620, y: 560 },
            { x: 650, y: 610 },
            { x: 680, y: 660 },
          ],
        },
        // Path 4: Royal Highway road connecting settlements
        {
          id: 'p_road_highway',
          style: 'road',
          width: 5,
          color: '#8c7b64',
          opacity: 0.85,
          smoothed: true,
          points: [
            { x: 330, y: 460 },
            { x: 460, y: 470 },
            { x: 550, y: 450 },
            { x: 620, y: 440 },
            { x: 780, y: 480 },
            { x: 880, y: 490 },
          ],
        },
        // Path 5: Nautical Sea Route connecting northern haven across the ocean
        {
          id: 'p_sea_route',
          style: 'trade_route',
          width: 4,
          color: '#f59e0b',
          dashPattern: [8, 6],
          opacity: 0.9,
          smoothed: true,
          points: [
            { x: 280, y: 160 },
            { x: 360, y: 120 },
            { x: 680, y: 110 },
            { x: 980, y: 180 },
            { x: 1140, y: 380 },
            { x: 880, y: 490 },
          ],
        },
      ],
      labels: [
        {
          id: 'lbl_realm_title',
          text: 'THE SUNDERED REALM',
          x: 700,
          y: 70,
          fontSize: 28,
          fontFamily: "'Cinzel', serif",
          color: '#451a03',
          strokeColor: '#fef3c7',
          strokeWidth: 2,
          rotation: 0,
          bannerStyle: 'none',
          letterSpacing: 6,
        },
        {
          id: 'lbl_frost_peaks',
          text: 'GLACIAL REACHES',
          x: 480,
          y: 145,
          fontSize: 20,
          fontFamily: "'Cinzel', serif",
          color: '#ffffff',
          strokeColor: '#164e63',
          strokeWidth: 3.5,
          rotation: -2,
          bannerStyle: 'none',
          letterSpacing: 4,
        },
        {
          id: 'lbl_verdant',
          text: 'VALE OF THE LION',
          x: 740,
          y: 430,
          fontSize: 18,
          fontFamily: "'Cinzel', serif",
          color: '#fef08a',
          strokeColor: '#14532d',
          strokeWidth: 3,
          rotation: 0,
          bannerStyle: 'none',
          letterSpacing: 3,
        },
        {
          id: 'lbl_south_wastes',
          text: 'SUN-SCORCHED CANYONS',
          x: 720,
          y: 690,
          fontSize: 19,
          fontFamily: "'Cinzel', serif",
          color: '#fed7aa',
          strokeColor: '#7c2d12',
          strokeWidth: 3.5,
          rotation: 0,
          bannerStyle: 'none',
          letterSpacing: 3,
        },
        {
          id: 'lbl_sea',
          text: 'The Abyssal Expanse',
          x: 1120,
          y: 280,
          fontSize: 21,
          fontFamily: "'Cormorant Garamond', serif",
          color: '#99f6e4',
          strokeColor: '#134e4a',
          strokeWidth: 3,
          rotation: -6,
          bannerStyle: 'none',
          letterSpacing: 3,
        },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  /* Verdant Reach — warm starter composition on a clean canvas.        */
  /* ------------------------------------------------------------------ */
  verdant_reach: {
    name: TEMPLATE_PRESENTATIONS.verdant_reach.name,
    description: TEMPLATE_PRESENTATIONS.verdant_reach.description,
    previewColor: '#6f9a54',
    presentation: TEMPLATE_PRESENTATIONS.verdant_reach,
    project: {
      name: 'The Verdant Reach',
      waterDeepColor: '#2f6f74',
      waterShallowColor: '#7fb6a8',
      stamps: [],
      paths: [
        {
          id: 'verdant_river',
          style: 'river',
          width: 9,
          color: '#5fb3c4',
          opacity: 0.92,
          smoothed: true,
          points: [
            { x: 630, y: 240 },
            { x: 660, y: 320 },
            { x: 640, y: 400 },
            { x: 700, y: 470 },
            { x: 760, y: 540 },
          ],
        },
        {
          id: 'verdant_road',
          style: 'road',
          width: 5,
          color: '#9c7b52',
          opacity: 0.85,
          smoothed: true,
          points: [
            { x: 500, y: 300 },
            { x: 590, y: 330 },
            { x: 700, y: 320 },
            { x: 820, y: 360 },
          ],
        },
      ],
      labels: [
        {
          id: 'verdant_label',
          text: 'THE VERDANT REACH',
          x: 700,
          y: 120,
          fontSize: 26,
          fontFamily: "'Cinzel', serif",
          color: '#fef3c7',
          strokeColor: '#2f3a1e',
          strokeWidth: 3,
          rotation: 0,
          bannerStyle: 'parchment_ribbon',
          boxColor: '#3f5a2c',
          boxBorderColor: '#d9c98a',
          boxOpacity: 0.9,
          letterSpacing: 5,
        },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  /* Amber Marches — dry frontier starter.                              */
  /* ------------------------------------------------------------------ */
  amber_marches: {
    name: TEMPLATE_PRESENTATIONS.amber_marches.name,
    description: TEMPLATE_PRESENTATIONS.amber_marches.description,
    previewColor: '#d9b56a',
    presentation: TEMPLATE_PRESENTATIONS.amber_marches,
    project: {
      name: 'The Amber Marches',
      waterDeepColor: '#5b7f86',
      waterShallowColor: '#b98a5a',
      stamps: [],
      paths: [
        {
          id: 'amber_road',
          style: 'road',
          width: 6,
          color: '#8a5a2b',
          opacity: 0.9,
          smoothed: true,
          points: [
            { x: 380, y: 640 },
            { x: 520, y: 560 },
            { x: 700, y: 520 },
            { x: 860, y: 470 },
            { x: 1010, y: 420 },
          ],
        },
        {
          id: 'amber_river',
          style: 'river',
          width: 8,
          color: '#b98a5a',
          opacity: 0.9,
          smoothed: true,
          points: [
            { x: 900, y: 250 },
            { x: 880, y: 330 },
            { x: 910, y: 410 },
            { x: 950, y: 480 },
          ],
        },
      ],
      labels: [
        {
          id: 'amber_label',
          text: 'THE AMBER MARCHES',
          x: 700,
          y: 110,
          fontSize: 24,
          fontFamily: "'Cinzel', serif",
          color: '#4a2c12',
          strokeColor: '#f6e6bd',
          strokeWidth: 3,
          rotation: 0,
          bannerStyle: 'stone_plaque',
          boxColor: '#7a4a22',
          boxBorderColor: '#e9cf9a',
          boxOpacity: 0.88,
          letterSpacing: 4,
        },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  /* Blank sheet.                                                       */
  /* ------------------------------------------------------------------ */
  blank_canvas: {
    name: TEMPLATE_PRESENTATIONS.blank_canvas.name,
    description: TEMPLATE_PRESENTATIONS.blank_canvas.description,
    previewColor: '#e2d6b5',
    presentation: TEMPLATE_PRESENTATIONS.blank_canvas,
    project: {
      name: 'New Uncharted Realm',
      waterDeepColor: '#152d2c',
      waterShallowColor: '#497e7c',
      stamps: [],
      paths: [],
      labels: [],
    },
  },

  blank: {
    name: TEMPLATE_PRESENTATIONS.blank.name,
    description: TEMPLATE_PRESENTATIONS.blank.description,
    previewColor: '#e2d6b5',
    presentation: TEMPLATE_PRESENTATIONS.blank,
    project: {
      name: 'New Uncharted Realm',
      waterDeepColor: '#152d2c',
      waterShallowColor: '#497e7c',
      stamps: [],
      paths: [],
      labels: [],
    },
  },
};

export { colorOr };
