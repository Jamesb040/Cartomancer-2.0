/**
 * Cartomancer Fantasy Map Maker - Layers & Atmosphere Drawer
 * ----------------------------------------------------------------------------
 * A walnut side drawer where each layer is a small card: eye/lock brass toggles,
 * a soft opacity slider and, for the atmosphere row, the light & season controls.
 * All behaviour is unchanged from the original inspector.
 */

import React from 'react';
import { LayerState, AtmosphereFilter } from '../types';
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Layers as LayersIcon,
  X,
  Sliders,
  Sparkles,
  TreePine,
  Spline,
  TrendingUp,
  Paintbrush,
  MountainSnow,
  Sun,
} from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface LayersPanelProps {
  isOpen: boolean;
  onClose: () => void;
  layers: {
    water: LayerState;
    landmass: LayerState;
    textures: LayerState;
    elevation: LayerState;
    stamps: LayerState;
    paths: LayerState;
    labels: LayerState;
    grid: LayerState;
    atmosphere: LayerState;
  };
  onUpdateLayer: (layerKey: string, updates: Partial<LayerState>) => void;
  stampCount: number;
  pathCount: number;
  labelCount: number;
  atmosphere?: AtmosphereFilter;
  onAtmosphereChange?: (updates: Partial<AtmosphereFilter>) => void;
  stampCategoryVisibility?: Record<string, boolean>;
  onToggleStampCategory?: (category: string) => void;
}

interface LayerMeta {
  key: string;
  keys: string[];
  name: string;
  icon: React.ElementType;
  description: string;
  countBadge?: number;
}

const STAMP_CATEGORIES: Array<[string, string]> = [
  ['trees', 'Trees'],
  ['mountains', 'Mountains'],
  ['lakes', 'Lakes'],
  ['swamps', 'Swamps'],
  ['forts', 'Forts'],
  ['castles', 'Castles'],
  ['settlements', 'Settlements'],
  ['piers', 'Piers'],
  ['water_maritime', 'Maritime'],
  ['decorations', 'Decorations'],
  ['custom', 'Custom AI'],
];

const TIME_OF_DAY: Array<{ id: string; label: string }> = [
  { id: 'day', label: 'Day' },
  { id: 'golden_hour', label: 'Golden' },
  { id: 'sunset', label: 'Sunset' },
  { id: 'twilight', label: 'Twilight' },
  { id: 'night', label: 'Night' },
  { id: 'torchlight', label: 'Torch' },
  { id: 'overcast', label: 'Overcast' },
];

const SEASONS: Array<{ id: string; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'snow_winter', label: 'Snow' },
  { id: 'autumn_leaves', label: 'Autumn' },
  { id: 'spring_blossom', label: 'Blossom' },
  { id: 'desert_sand', label: 'Sand' },
];

export const LayersPanel: React.FC<LayersPanelProps> = React.memo(({
  isOpen,
  onClose,
  layers,
  onUpdateLayer,
  stampCount,
  pathCount,
  labelCount,
  atmosphere,
  onAtmosphereChange,
  stampCategoryVisibility = {},
  onToggleStampCategory,
}) => {
  useEscapeKey(onClose, isOpen);

  if (!isOpen) return null;

  const layerItems: LayerMeta[] = [
    { key: 'terrain', keys: ['landmass', 'water'], name: 'Terrain & Coast', icon: MountainSnow, description: 'Land, sea, and coastline boundary' },
    { key: 'biomes', keys: ['textures'], name: 'Biomes & Soil', icon: Paintbrush, description: 'Land and water textures' },
    { key: 'elevation', keys: ['elevation'], name: 'Elevation & Relief', icon: TrendingUp, description: 'Relief, height, and contours' },
    { key: 'paths', keys: ['paths'], name: 'Paths & Rivers', icon: Spline, description: 'Waterways, roads, and borders', countBadge: pathCount },
    { key: 'labels-objects', keys: ['labels', 'stamps'], name: 'Labels & Objects', icon: TreePine, description: 'Names, markers, and map objects', countBadge: labelCount + stampCount },
    { key: 'atmosphere', keys: ['atmosphere'], name: 'Atmosphere & Light', icon: Sun, description: 'Time of day, particles, and vignette' },
  ];

  return (
    <aside
      id="layers-inspector-drawer"
      className="cm-drawer-right relative w-80 shrink-0 flex flex-col select-none animate-in slide-in-from-right-4 duration-200"
      aria-label="Layers and atmosphere"
    >
      {/* Header */}
      <div className="cm-panel-header flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="cm-panel-tool-icon">
            <LayersIcon className="w-4 h-4" />
          </span>
          <div>
            <h3 className="cm-panel-title text-[14px]">Layer Hierarchy</h3>
            <p className="cm-panel-subtitle">Bottom-up paint order</p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="cm-icon-btn" aria-label="Close layers" title="Close (Esc)">
          <X className="w-4 h-4" />
        </button>
      </div>

      {onToggleStampCategory && (
        <div className="mx-3 mt-3 rounded-xl border border-line bg-card p-2.5">
          <div className="cm-group-label mb-2">Stamp visibility</div>
          <div className="grid grid-cols-2 gap-1">
            {STAMP_CATEGORIES.map(([category, label]) => {
              const visible = stampCategoryVisibility[category] !== false;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onToggleStampCategory(category)}
                  className={`flex items-center justify-between rounded-md border px-2 py-1 text-[10px] font-semibold transition-all cursor-pointer ${
                    visible
                      ? 'border-[rgba(143,169,123,0.35)] bg-[var(--sage-wash)] text-sage'
                      : 'border-line bg-well text-ink-faint line-through'
                  }`}
                >
                  <span>{label}</span>
                  <span className="text-[9px] cm-num opacity-80">{visible ? 'ON' : 'OFF'}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Layers List */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {layerItems.map((item) => {
          const states = item.keys.map((key) => (layers as any)[key] as LayerState).filter(Boolean);
          if (states.length === 0) return null;
          const state: LayerState = {
            id: item.key,
            name: item.name,
            visible: states.every((layer) => layer.visible),
            locked: states.every((layer) => layer.locked),
            opacity: Math.min(...states.map((layer) => layer.opacity ?? 1)),
          };
          const updateGroup = (updates: Partial<LayerState>) =>
            item.keys.forEach((key) => onUpdateLayer(key, updates));
          const Icon = item.icon;

          return (
            <div key={item.key} className="cm-layer-row" data-hidden={!state.visible}>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${state.visible ? 'text-brass' : 'text-ink-faint'}`} />
                  <span className="text-xs font-semibold text-ink truncate">{item.name}</span>
                  {item.countBadge !== undefined && (
                    <span className="cm-num text-[10px] text-brass">({item.countBadge})</span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    id={`btn-layer-visibility-${item.key}`}
                    onClick={() => updateGroup({ visible: !state.visible })}
                    className={`cm-icon-btn !w-6 !h-6 ${state.visible ? 'hover:text-brass' : 'opacity-60'}`}
                    title={state.visible ? 'Hide layer' : 'Show layer'}
                    aria-pressed={state.visible}
                  >
                    {state.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    id={`btn-layer-lock-${item.key}`}
                    onClick={() => updateGroup({ locked: !state.locked })}
                    className={`cm-icon-btn !w-6 !h-6 ${
                      state.locked ? 'text-brass bg-[var(--brass-wash)]' : 'opacity-70'
                    }`}
                    title={state.locked ? 'Unlock layer' : 'Lock layer'}
                    aria-pressed={state.locked}
                  >
                    {state.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Opacity slider */}
              <div className="flex items-center gap-2 pl-6">
                <Sliders className="w-3 h-3 text-ink-faint" />
                <input
                  id={`slider-layer-opacity-${item.key}`}
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={state.opacity ?? 1}
                  onChange={(e) => updateGroup({ opacity: Number(e.target.value) })}
                  disabled={!state.visible || state.locked}
                  className="cursor-pointer"
                  aria-label={`${item.name} opacity`}
                />
                <span className="cm-num text-[10px] text-ink-mute w-8 text-right">
                  {Math.round((state.opacity ?? 1) * 100)}%
                </span>
              </div>

              {/* Atmosphere Controls */}
              {item.key === 'atmosphere' && atmosphere && onAtmosphereChange && state.visible && (
                <div className="mt-2.5 pt-2.5 border-t border-line flex flex-col gap-3 pl-1">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-ink-soft flex items-center gap-1.5">
                        <Sun className="w-3.5 h-3.5 text-brass" />
                        <span>Time of day</span>
                      </span>
                      <span className="cm-num text-[10px] text-ink-mute">
                        {Math.round((atmosphere.lightIntensity ?? 0.7) * 100)}%
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1">
                      {TIME_OF_DAY.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onAtmosphereChange({ timeOfDay: t.id as any })}
                          className={`px-1.5 py-1 rounded-md text-[10px] font-semibold border text-center transition-all cursor-pointer ${
                            (atmosphere.timeOfDay || 'day') === t.id
                              ? 'bg-[linear-gradient(180deg,var(--brass-btn-from),var(--brass-btn-to))] text-[var(--text-on-accent)] border-[var(--brass-deep)]'
                              : 'bg-well text-ink-soft border-line hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] text-ink-mute shrink-0">Intensity</span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={atmosphere.lightIntensity ?? 0.7}
                        onChange={(e) =>
                          onAtmosphereChange({ lightIntensity: Number(e.target.value) })
                        }
                        className="cursor-pointer"
                        aria-label="Light intensity"
                      />
                    </div>
                  </div>

                  {/* Seasonal Particle Physics Fill */}
                  <div className="flex flex-col gap-1.5 pt-1 border-t border-line">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-ink-soft flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-lagoon" />
                        <span>Seasonal dusting</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      {SEASONS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => onAtmosphereChange({ seasonFill: s.id as any })}
                          className={`px-1.5 py-1 rounded-md text-[10px] font-semibold border text-center transition-all cursor-pointer ${
                            (atmosphere.seasonFill || 'none') === s.id
                              ? 'bg-[var(--sage-wash)] text-sage border-[rgba(143,169,123,0.5)]'
                              : 'bg-well text-ink-soft border-line hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Vignette Edge Shading */}
                  <div className="flex items-center gap-2 pt-1 border-t border-line">
                    <span className="text-[10px] text-ink-mute shrink-0">Vignette</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={atmosphere.vignette ?? 0.3}
                      onChange={(e) => onAtmosphereChange({ vignette: Number(e.target.value) })}
                      className="cursor-pointer"
                      aria-label="Vignette strength"
                    />
                    <span className="cm-num text-[10px] text-ink-mute w-8 text-right">
                      {Math.round((atmosphere.vignette ?? 0.3) * 100)}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="cm-panel-footer text-center">
        <span className="inline-flex items-center gap-1.5">
          <LayersIcon className="w-3 h-3 text-brass" />
          Layers paint bottom-up, like a real atlas
        </span>
      </div>
    </aside>
  );
});
