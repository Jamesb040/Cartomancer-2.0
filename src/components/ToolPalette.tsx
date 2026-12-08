/**
 * Cartomancer Fantasy Map Maker - Cartographer's Tool Rail
 * ----------------------------------------------------------------------------
 * A walnut rail of hand-tool buttons. The active tool reads as a pressed brass
 * stamp with a warm lamp glow; hovering raises a small "field note" card with
 * the tool's name, hotkey and a line of flavor.
 */

import React from 'react';
import {
  MousePointer,
  MountainSnow,
  Paintbrush,
  TrendingUp,
  TreePine,
  Spline,
  Shield,
  Type,
  Grid,
  Eraser,
  Layers,
  Globe,
} from 'lucide-react';
import { ToolType } from '../types';

interface ToolPaletteProps {
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  onOpenAssetOutliner?: () => void;
  onOpenWorldAdvisor?: () => void;
  assetCount?: number;
  isToolSettingsOpen?: boolean;
}

interface ToolDefinition {
  id: ToolType;
  name: string;
  hotkey: string;
  group: 'terrain' | 'atlas' | 'utility';
  icon: React.ElementType;
  description: string;
  flavor: string;
}

const TOOLS: ToolDefinition[] = [
  {
    id: 'select',
    name: 'Select & Transform',
    hotkey: 'V',
    group: 'terrain',
    icon: MousePointer,
    description: 'Select, move, scale, or rotate placed stamps, territories, paths, and labels',
    flavor: 'Pick up an object and nudge it into place.',
  },
  {
    id: 'mask',
    name: 'Landmass Sculptor',
    hotkey: 'M',
    group: 'terrain',
    icon: MountainSnow,
    description: 'Sculpt continents, islands, and coastlines (Add Land / Carve Ocean)',
    flavor: 'Raise a continent from the deep, or drown a shore.',
  },
  {
    id: 'elevation',
    name: 'Elevation Sculptor',
    hotkey: 'E',
    group: 'terrain',
    icon: TrendingUp,
    description: 'Paint elevation contour heights, mountain ridges, and hillshading relief',
    flavor: 'Lift ridges and uplands till the lamplight catches them.',
  },
  {
    id: 'brush',
    name: 'Biome Texture Brush',
    hotkey: 'B',
    group: 'terrain',
    icon: Paintbrush,
    description: 'Paint biomes: meadows, deserts, snow, rocks, marshes, volcanic soil',
    flavor: 'Meadows, pinewoods, dunes — one dab at a time.',
  },
  {
    id: 'path',
    name: 'Path & River Pen',
    hotkey: 'P',
    group: 'atlas',
    icon: Spline,
    description: 'Draw winding rivers, cobblestone roads, and trade routes',
    flavor: 'Let rivers wander and roads find their way.',
  },
  {
    id: 'territory',
    name: 'Political Territory',
    hotkey: 'R',
    group: 'atlas',
    icon: Shield,
    description: 'Draw kingdom regions and political territories with inner border glow',
    flavor: 'Claim borders with a herald\u2019s flourish.',
  },
  {
    id: 'stamp',
    name: 'Stamp Placement',
    hotkey: 'S',
    group: 'atlas',
    icon: TreePine,
    description: 'Place mountains, forests, castles, and custom uploaded AI assets',
    flavor: 'Set down forests, keeps and little wonders.',
  },
  {
    id: 'text',
    name: 'Fantasy Map Labels',
    hotkey: 'T',
    group: 'atlas',
    icon: Type,
    description: 'Add ornate medieval and fantasy typography annotations',
    flavor: 'Name the seas and title the world.',
  },
  {
    id: 'grid',
    name: 'Map Grid Overlay',
    hotkey: 'G',
    group: 'utility',
    icon: Grid,
    description: 'Configure tactical square, hexagonal, or isometric map grids',
    flavor: 'Square up your atlas for the players.',
  },
  {
    id: 'eraser',
    name: 'Eraser & Thinning',
    hotkey: 'X',
    group: 'utility',
    icon: Eraser,
    description: 'Erase or probabilistically thin out placed stamps, paths, territories, or labels',
    flavor: 'Soft pencil-rubber for second thoughts.',
  },
];

export const ToolPalette: React.FC<ToolPaletteProps> = React.memo(({
  activeTool,
  onSelectTool,
  onOpenAssetOutliner,
  onOpenWorldAdvisor,
  assetCount,
  isToolSettingsOpen = false,
}) => {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;

      const key = e.key.toUpperCase();
      const match = TOOLS.find((t) => t.hotkey === key);
      if (match) {
        e.preventDefault();
        onSelectTool(match.id);
      } else if (key === 'L' && onOpenAssetOutliner) {
        e.preventDefault();
        onOpenAssetOutliner();
      } else if (key === 'W' && onOpenWorldAdvisor) {
        e.preventDefault();
        onOpenWorldAdvisor();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectTool, onOpenAssetOutliner, onOpenWorldAdvisor]);

  return (
    <aside
      id="tool-palette"
      className="cm-rail flex flex-col items-center py-2.5 gap-1.5 z-30 select-none justify-between shrink-0"
    >
      <div className="flex flex-col gap-1 w-full px-2">
        {TOOLS.map((tool, index) => {
          const Icon = tool.icon;
          const isActive = activeTool === tool.id;
          const prevGroup = index > 0 ? TOOLS[index - 1].group : tool.group;
          const showDivider = prevGroup !== tool.group;

          return (
            <React.Fragment key={tool.id}>
              {showDivider && <div className="cm-rail-divider" />}
              <button
                id={`tool-btn-${tool.id}`}
                onClick={() => onSelectTool(tool.id)}
                data-active={isActive}
                className="cm-tool-btn group"
                aria-pressed={isActive}
                aria-label={`${tool.name} (${tool.hotkey})`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.1 : 1.8} />

                {/* Hotkey Badge */}
                <span
                  className={`cm-hotkey ${
                    isActive ? 'opacity-80' : 'text-ink-faint group-hover:text-ink-soft'
                  }`}
                >
                  {tool.hotkey}
                </span>

                {/* Panel Open Indicator Pip — a lit lamp */}
                {isActive && isToolSettingsOpen && (
                  <span className="cm-tool-active-lamp" aria-hidden="true" />
                )}

                {/* Friendly Field Note Tooltip */}
                <div className="cm-tooltip" role="tooltip">
                  <div className="cm-tooltip-title">
                    <span>{tool.name}</span>
                    <span className="cm-kbd">{tool.hotkey}</span>
                  </div>
                  <div className="cm-tooltip-flavor">{tool.flavor}</div>
                  <div className="cm-tooltip-desc">
                    {isActive && isToolSettingsOpen
                      ? 'Click again to fold the options drawer away.'
                      : tool.description}
                  </div>
                </div>
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Bottom Studio Buttons: Planet Advisor & Asset Outliner */}
      <div className="w-full px-2 pt-2 border-t border-line flex flex-col items-center gap-1.5">
        {onOpenWorldAdvisor && (
          <button
            id="tool-palette-world-advisor-btn"
            onClick={onOpenWorldAdvisor}
            className="cm-tool-btn group"
            style={{ color: 'var(--sage-text)' }}
            aria-label="Planet Advisor (W)"
          >
            <Globe className="w-[18px] h-[18px]" />
            <span className="cm-hotkey opacity-70">W</span>
            <div className="cm-tooltip" role="tooltip">
              <div className="cm-tooltip-title">
                <span>Planet Advisor</span>
                <span className="cm-kbd">W</span>
              </div>
              <div className="cm-tooltip-flavor">Consult the cosmology desk.</div>
              <div className="cm-tooltip-desc">
                Canvas sizes, tectonic sculpting, river basins and ecosystem seeding.
              </div>
            </div>
          </button>
        )}

        {onOpenAssetOutliner && (
          <button
            id="tool-palette-asset-table-btn"
            onClick={onOpenAssetOutliner}
            className="cm-tool-btn group"
            style={{ color: 'var(--sage-text)' }}
            aria-label="Master Asset Outliner (L)"
          >
            <Layers className="w-[18px] h-[18px]" />
            {assetCount !== undefined && assetCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 grid place-items-center bg-sage text-[9px] font-bold text-[var(--text-on-accent)] rounded-full border border-[var(--sage-deep)] shadow-sm">
                {assetCount > 99 ? '99+' : assetCount}
              </span>
            )}
            <div className="cm-tooltip" role="tooltip">
              <div className="cm-tooltip-title">
                <span>Asset Outliner</span>
                <span className="cm-kbd">L</span>
              </div>
              <div className="cm-tooltip-flavor">The ledger of everything placed.</div>
              <div className="cm-tooltip-desc">
                Search, locate, and tidy every stamp, path and label on the sheet.
              </div>
            </div>
          </button>
        )}
      </div>
    </aside>
  );
});
