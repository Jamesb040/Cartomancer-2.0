/**
 * Cartomancer Fantasy Map Maker - Merak-Inspired Dark Studio Top Navigation Bar
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  Undo2,
  Redo2,
  Download,
  FolderOpen,
  Save,
  ZoomIn,
  ZoomOut,
  Maximize2,
  HelpCircle,
  Sparkles,
  Mountain,
  Layers,
  Globe,
  Map as MapIcon,
  ChevronDown,
  FileUp,
  Palette,
  FilePlus,
  HardDrive,
  Clock,
  Expand,
} from 'lucide-react';
import { CanvasDimensions } from '../types';
import { UiThemeId } from '../data/themes';
import { ThemeSwatches } from './ThemeSwatches';

interface NavbarProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  dimensions?: CanvasDimensions;
  canUndo: boolean;
  canRedo: boolean;
  undoCount: number;
  redoCount: number;
  onUndo: () => void;
  onRedo: () => void;
  zoom: number;
  onZoomChange: (newZoom: number) => void;
  onResetZoom: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onFitToScreen?: () => void;
  topographicalView: boolean;
  onToggleTopographicalView: () => void;
  onOpenTemplates: () => void;
  onOpenWorldAdvisor?: () => void;
  onOpenAssetOutliner?: () => void;
  assetCount?: number;
  onOpenMapImport?: () => void;
  onOpenShaderLab?: () => void;
  onOpenExport: () => void;
  onSaveJson: () => void;
  onLoadJson: () => void;
  onNewMap?: () => void;
  onOpenHelp: () => void;
  onToggleLayersPanel: () => void;
  isLayersPanelOpen: boolean;
  isAutosaveEnabled?: boolean;
  onToggleAutosave?: (enabled: boolean) => void;
  autosaveStatus?: 'idle' | 'saving' | 'saved' | 'error';
  lastAutosaveTime?: number | null;
  fsaFolderName?: string | null;
  onLinkFsaFolder?: () => Promise<void>;
  onUnlinkFsaFolder?: () => void;
  onTriggerAutosave?: () => void;
  onRestoreAutosave?: () => void;
  hasRecoveryDraft?: boolean;
  /** Active workshop lighting (theme). */
  uiTheme?: UiThemeId;
  onSelectTheme?: (theme: UiThemeId) => void;
}

export const Navbar: React.FC<NavbarProps> = React.memo(({
  projectName,
  onProjectNameChange,
  dimensions,
  canUndo,
  canRedo,
  undoCount,
  redoCount,
  onUndo,
  onRedo,
  zoom,
  onZoomChange,
  onResetZoom,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
  topographicalView,
  onToggleTopographicalView,
  onOpenTemplates,
  onOpenWorldAdvisor,
  onOpenAssetOutliner,
  assetCount,
  onOpenMapImport,
  onOpenShaderLab,
  onOpenExport,
  onSaveJson,
  onLoadJson,
  onNewMap,
  onOpenHelp,
  onToggleLayersPanel,
  isLayersPanelOpen,
  isAutosaveEnabled = false,
  onToggleAutosave,
  autosaveStatus = 'idle',
  lastAutosaveTime = null,
  fsaFolderName = null,
  onLinkFsaFolder,
  onUnlinkFsaFolder,
  onTriggerAutosave,
  onRestoreAutosave,
  hasRecoveryDraft = false,
  uiTheme = 'guildhall',
  onSelectTheme,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header
      id="main-navbar"
      className="cm-navbar px-3 sm:px-4 flex items-center justify-between select-none text-ink gap-2"
    >
      {/* Left: Brand, Realm Name, Project Menu & Planet Advisor */}
      <div className="flex items-center gap-2 min-w-0 shrink overflow-hidden">
        {/* Brand */}
        <div className="flex items-center gap-2.5 pr-3 border-r border-line shrink-0">
          <div className="cm-brand-mark">
            <Compass className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </div>
          <div className="hidden sm:flex flex-col justify-center leading-none">
            <span className="cm-brand-wordmark">Cartomancer</span>
            <span className="cm-brand-sub mt-1">Cartographer's Studio</span>
          </div>
        </div>

        {/* Project Name editable */}
        <div className="cm-name-field shrink min-w-[90px]" title="Name your realm">
          <MapIcon className="w-3.5 h-3.5 text-brass shrink-0" />
          <input
            id="project-name-input"
            type="text"
            value={projectName ?? ''}
            onChange={(e) => onProjectNameChange(e.target.value)}
            className="focus:outline-none w-24 sm:w-32 md:w-40 truncate"
            placeholder="Name your realm..."
          />
        </div>

        {/* Master Project Dropdown */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            id="btn-map-menu-dropdown"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`cm-nav-btn whitespace-nowrap ${isMenuOpen ? 'cm-nav-btn-brass' : ''}`}
            title="Open Map Menu: Import Map, Export, Save, Open, Studios, and Presets"
          >
            <FolderOpen className={`w-3.5 h-3.5 shrink-0 ${isMenuOpen ? '' : 'text-brass'}`} />
            <span>Map Menu</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 shrink-0 ${isMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isMenuOpen && (
            <div
              id="map-menu-popover"
              className="cm-popover absolute left-0 mt-2 w-80 sm:w-96 max-h-[calc(100vh-4.5rem)] flex flex-col z-50"
            >
              {/* Dropdown Header */}
              <div className="cm-popover-header flex items-center justify-between shrink-0">
                <div>
                  <div className="cm-section-title text-[13px] truncate max-w-[220px]">
                    {projectName || 'Untitled Realm'}
                  </div>
                  <div className="text-[10px] text-ink-faint">Project Management & Studios</div>
                </div>
                {dimensions && (
                  <span className="cm-num text-[10px] text-brass">
                    {dimensions.width}×{dimensions.height}
                  </span>
                )}
              </div>

              {/* Scrollable Dropdown Body */}
              <div className="overflow-y-auto overscroll-contain flex-1 divide-y divide-[var(--border-subtle)] py-1">
                {/* Section 1: File & Transfer */}
                <div className="p-1.5 space-y-0.5">
                  <div className="cm-menu-section-label">File & Transfer</div>

                  {onOpenMapImport && (
                    <button
                      id="menu-item-import-map"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onOpenMapImport();
                      }}
                      className="cm-menu-item justify-between px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="cm-menu-icon" data-tone="lagoon">
                          <FileUp className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-ink">
                            Import Map / Reference Image
                          </div>
                          <div className="text-[10px] text-ink-faint leading-tight">
                            Extract coastline mask or overlay reference map
                          </div>
                        </div>
                      </div>
                    </button>
                  )}

                  <button
                    id="menu-item-export-map"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenExport();
                    }}
                    className="cm-menu-item justify-between px-2.5 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="cm-menu-icon">
                        <Download className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-ink">
                          Export High-Resolution Map
                        </div>
                        <div className="text-[10px] text-ink-faint leading-tight">
                          PNG, JPG, 4K/8K, Topography & Heightmap
                        </div>
                      </div>
                    </div>
                    <span className="cm-kbd">Ctrl+E</span>
                  </button>

                  <button
                    id="menu-item-save-json"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onSaveJson();
                    }}
                    className="cm-menu-item justify-between px-2.5 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="cm-menu-icon" data-tone="sage">
                        <Save className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-ink">Save Map Project</div>
                        <div className="text-[10px] text-ink-faint leading-tight">
                          Download complete .json project file
                        </div>
                      </div>
                    </div>
                    <span className="cm-kbd">Ctrl+S</span>
                  </button>

                  <button
                    id="menu-item-load-json"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onLoadJson();
                    }}
                    className="cm-menu-item justify-between px-2.5 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="cm-menu-icon">
                        <FolderOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-ink">Open Saved Map</div>
                        <div className="text-[10px] text-ink-faint leading-tight">
                          Load existing .json project file
                        </div>
                      </div>
                    </div>
                    <span className="cm-kbd">Ctrl+O</span>
                  </button>
                </div>

                {/* Section: Background Autosave */}
                <div className="p-2.5 bg-card mx-1.5 my-1 rounded-xl border border-line space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-brass shrink-0" />
                      <div>
                        <span className="text-xs font-semibold text-ink block leading-tight">
                          Background Autosave
                        </span>
                        <span className="text-[10px] text-ink-faint block leading-tight">
                          {isAutosaveEnabled
                            ? autosaveStatus === 'saving'
                              ? 'Saving snapshot...'
                              : 'Active (60s idle save)'
                            : 'Optional — currently disabled'}
                        </span>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input
                        type="checkbox"
                        id="toggle-autosave-enabled"
                        checked={Boolean(isAutosaveEnabled)}
                        onChange={(e) => onToggleAutosave?.(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="cm-switch" aria-hidden="true" />
                    </label>
                  </div>

                  {isAutosaveEnabled && (
                    <div className="space-y-1.5 pt-1 border-t border-line text-[11px]">
                      <div className="flex items-center justify-between text-ink-mute">
                        <span>Status:</span>
                        <span className="cm-num text-ink-soft">
                          {autosaveStatus === 'saving'
                            ? 'Saving...'
                            : lastAutosaveTime
                            ? `Saved at ${new Date(lastAutosaveTime).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}`
                            : 'Waiting for idle...'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-1 py-1 px-2 bg-well rounded-lg border border-line">
                        <div className="flex items-center gap-1.5 truncate text-ink-soft">
                          <HardDrive className="w-3.5 h-3.5 text-lagoon shrink-0" />
                          <span className="truncate">
                            {fsaFolderName ? `/${fsaFolderName}/` : 'Disk sync (FSA)'}
                          </span>
                        </div>
                        {fsaFolderName ? (
                          onUnlinkFsaFolder && (
                            <button
                              onClick={onUnlinkFsaFolder}
                              className="text-[10px] tone-danger hover:underline font-semibold shrink-0 cursor-pointer"
                            >
                              Unlink
                            </button>
                          )
                        ) : (
                          onLinkFsaFolder && (
                            <button
                              onClick={onLinkFsaFolder}
                              className="text-[10px] text-lagoon hover:underline font-semibold shrink-0 cursor-pointer"
                            >
                              Link Folder
                            </button>
                          )
                        )}
                      </div>

                      {onTriggerAutosave && (
                        <button
                          onClick={onTriggerAutosave}
                          className="cm-btn cm-btn-sage w-full py-1.5 px-2 text-[11px]"
                        >
                          Save Snapshot Now
                        </button>
                      )}
                    </div>
                  )}

                  {onRestoreAutosave && (
                    <button
                      id="menu-item-restore-autosave"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onRestoreAutosave();
                      }}
                      className="cm-menu-item justify-between px-2 py-1.5 bg-well border border-line rounded-lg"
                    >
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-sage shrink-0" />
                        <span className="text-xs font-medium">Restore Autosaved Draft</span>
                      </div>
                      {hasRecoveryDraft && (
                        <span className="cm-chip cm-chip-sage">Draft ready</span>
                      )}
                    </button>
                  )}
                </div>

                {/* Section 2: Studios & World Generation */}
                <div className="p-1.5 space-y-0.5">
                  <div className="cm-menu-section-label">Studios & Generators</div>

                  {onOpenWorldAdvisor && (
                    <button
                      id="menu-item-world-advisor"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onOpenWorldAdvisor();
                      }}
                      className="cm-menu-item justify-between px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="cm-menu-icon">
                          <Globe className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-ink">
                            Planet Advisor & Canvas Size Studio
                          </div>
                          <div className="text-[10px] text-ink-faint leading-tight">
                            Resize map up to 4K, run tectonic & river generators
                          </div>
                        </div>
                      </div>
                    </button>
                  )}

                  {onOpenShaderLab && (
                    <button
                      id="menu-item-shader-lab"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onOpenShaderLab();
                      }}
                      className="cm-menu-item justify-between px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="cm-menu-icon" data-tone="clay">
                          <Palette className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-ink">
                            Shader Lab & Palette Studio
                          </div>
                          <div className="text-[10px] text-ink-faint leading-tight">
                            Pick colors from images & build custom biome shaders
                          </div>
                        </div>
                      </div>
                    </button>
                  )}

                  {onOpenAssetOutliner && (
                    <button
                      id="menu-item-asset-outliner"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onOpenAssetOutliner();
                      }}
                      className="cm-menu-item justify-between px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="cm-menu-icon" data-tone="sage">
                          <Layers className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-ink flex items-center gap-1.5">
                            <span>Master Assets Outliner</span>
                            {assetCount !== undefined && (
                              <span className="text-[10px] text-sage cm-num">
                                ({assetCount})
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-ink-faint leading-tight">
                            Inspect, search, center & delete placed assets
                          </div>
                        </div>
                      </div>
                    </button>
                  )}

                  <button
                    id="menu-item-templates"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenTemplates();
                    }}
                    className="cm-menu-item justify-between px-2.5 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="cm-menu-icon" data-tone="plum">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-ink">
                          World Templates & Presets
                        </div>
                        <div className="text-[10px] text-ink-faint leading-tight">
                          Continents, Pangaea, Archipelago starter realms
                        </div>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Section 3: Canvas Operations & Shortcuts */}
                <div className="p-1.5 space-y-0.5 pb-3">
                  <div className="cm-menu-section-label">Canvas & Help</div>

                  {/* View controls live here on narrow screens, where the navbar
                      cannot fit them without overlapping the brand. */}
                  <div className="min-[1200px]:hidden rounded-xl border border-line bg-well px-2.5 py-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-ink-soft">View</span>
                      <span className="flex items-center gap-1">
                        <button
                          id="menu-item-undo"
                          onClick={() => {
                            setIsMenuOpen(false);
                            onUndo();
                          }}
                          disabled={!canUndo}
                          className="cm-chip-btn disabled:opacity-40"
                          title="Undo (Ctrl+Z)"
                          aria-label="Undo"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id="menu-item-redo"
                          onClick={() => {
                            setIsMenuOpen(false);
                            onRedo();
                          }}
                          disabled={!canRedo}
                          className="cm-chip-btn disabled:opacity-40"
                          title="Redo (Ctrl+Y)"
                          aria-label="Redo"
                        >
                          <Redo2 className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] text-ink-faint">Zoom</span>
                      <span className="flex items-center gap-1">
                        <button
                          id="menu-item-zoom-out"
                          onClick={() => (onZoomOut ? onZoomOut() : onZoomChange(Math.max(0.1, +(zoom - 0.15).toFixed(2))))}
                          className="cm-chip-btn"
                          title="Zoom Out (Ctrl+-)"
                          aria-label="Zoom out"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id="menu-item-zoom-reset"
                          onClick={() => {
                            setIsMenuOpen(false);
                            onResetZoom();
                          }}
                          className="cm-chip-btn cm-num min-w-[52px] justify-center"
                          title="Reset Zoom"
                        >
                          {Math.round(zoom * 100)}%
                        </button>
                        <button
                          id="menu-item-zoom-in"
                          onClick={() => (onZoomIn ? onZoomIn() : onZoomChange(Math.min(6.0, +(zoom + 0.15).toFixed(2))))}
                          className="cm-chip-btn"
                          title="Zoom In (Ctrl++)"
                          aria-label="Zoom in"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id="menu-item-zoom-fit"
                          onClick={() => {
                            setIsMenuOpen(false);
                            (onFitToScreen ?? onResetZoom)();
                          }}
                          className="cm-chip-btn"
                          title="Fit Map to Screen"
                          aria-label="Fit map to screen"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    </div>

                    <button
                      id="menu-item-topography"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onToggleTopographicalView();
                      }}
                      className="cm-menu-item justify-between px-2 py-1.5 rounded-lg"
                      aria-pressed={topographicalView}
                    >
                      <span className="flex items-center gap-2 text-xs font-semibold text-ink">
                        <Mountain className="w-3.5 h-3.5 text-sage" />
                        Topography
                      </span>
                      <span className={`cm-num text-[10px] ${topographicalView ? 'text-sage' : 'text-ink-faint'}`}>
                        {topographicalView ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>

                  {onNewMap && (
                    <button
                      id="menu-item-new-map"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onNewMap();
                      }}
                      className="cm-menu-item justify-between px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="cm-menu-icon" data-tone="clay">
                          <FilePlus className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-ink">New Blank Map</div>
                          <div className="text-[10px] text-ink-faint leading-tight">
                            Clear canvas and start fresh ocean realm
                          </div>
                        </div>
                      </div>
                    </button>
                  )}

                  <button
                    id="menu-item-help"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenHelp();
                    }}
                    className="cm-menu-item justify-between px-2.5 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="cm-menu-icon" data-tone="muted">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-ink">
                          Keyboard Shortcuts & Guide
                        </div>
                        <div className="text-[10px] text-ink-faint leading-tight">
                          Hotkeys, brush modes & tips
                        </div>
                      </div>
                    </div>
                    <span className="cm-kbd">?</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Planet Advisor & Map Size Quick Button */}
        {onOpenWorldAdvisor && (
          <button
            id="btn-open-world-advisor"
            onClick={onOpenWorldAdvisor}
            className="cm-nav-btn hidden md:inline-flex whitespace-nowrap shrink-0"
            title="Open Planet Advisor, Procedural World Sculptor & Canvas Resolution Studio"
          >
            <Globe className="w-3.5 h-3.5 text-brass shrink-0" />
            <span>Planet Advisor</span>
            {dimensions && (
              <span className="cm-num text-[10px] text-ink-faint pl-1.5 border-l border-line">
                {dimensions.width}×{dimensions.height}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Center Controls: Undo / Redo, Topography, & Zoom.
          Below 1200px these live in the Map Menu instead, so the three
          navbar groups can never overlap each other. */}
      <div className="hidden min-[1200px]:flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Undo / Redo */}
        <div className="flex items-center bg-card p-0.5 rounded-lg border border-line">
          <button
            id="btn-undo"
            onClick={onUndo}
            disabled={!canUndo}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              canUndo
                ? 'text-ink-soft hover:bg-raised hover:text-ink cursor-pointer'
                : 'text-ink-faint opacity-50 cursor-not-allowed'
            }`}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Undo</span>
            {undoCount > 0 && (
              <span className="cm-num text-[10px] text-brass">
                {undoCount}
              </span>
            )}
          </button>
          <div className="w-px h-3.5 bg-[var(--border-subtle)] my-auto" />
          <button
            id="btn-redo"
            onClick={onRedo}
            disabled={!canRedo}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              canRedo
                ? 'text-ink-soft hover:bg-raised hover:text-ink cursor-pointer'
                : 'text-ink-faint opacity-50 cursor-not-allowed'
            }`}
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Redo</span>
            {redoCount > 0 && (
              <span className="cm-num text-[10px] text-brass">
                {redoCount}
              </span>
            )}
          </button>
        </div>

        {/* Topographical View Toggle */}
        <button
          id="btn-toggle-topographical"
          onClick={onToggleTopographicalView}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
            topographicalView
              ? 'bg-[var(--sage-wash)] text-sage border-[rgba(143,169,123,0.5)]'
              : 'text-ink-soft border-line hover:bg-raised hover:text-ink'
          }`}
          title="Toggle Topographical Elevation Contour Heatmap"
        >
          <Mountain className="w-3.5 h-3.5 text-sage" />
          <span className="hidden md:inline">Topography</span>
        </button>

        {/* Zoom Controls */}
        <div className="cm-zoom-pill hidden lg:flex">
          <button
            id="btn-zoom-out"
            onClick={onZoomOut ? onZoomOut : () => onZoomChange(Math.max(0.1, +(zoom - 0.15).toFixed(2)))}
            className="p-1 hover:text-brass hover:bg-raised rounded-full transition-colors cursor-pointer"
            title="Zoom Out (Ctrl+-)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            id="btn-zoom-reset"
            onClick={onResetZoom}
            className="px-2 cm-num text-[11px] text-ink-soft hover:text-brass font-semibold cursor-pointer"
            title="Reset Zoom"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            id="btn-zoom-in"
            onClick={onZoomIn ? onZoomIn : () => onZoomChange(Math.min(6.0, +(zoom + 0.15).toFixed(2)))}
            className="p-1 hover:text-brass hover:bg-raised rounded-full transition-colors cursor-pointer"
            title="Zoom In (Ctrl++)"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            id="btn-zoom-fit"
            onClick={onFitToScreen ? onFitToScreen : onResetZoom}
            className="p-1 hover:text-brass hover:bg-raised rounded-full transition-colors ml-0.5 cursor-pointer"
            title="Fit Map to Screen"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Right Quick Controls: Save, Export, Layers, Help */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto z-30">
        <button
          id="btn-save-json"
          onClick={onSaveJson}
          className="cm-nav-btn whitespace-nowrap"
          title="Save Map to Computer (Ctrl+S)"
        >
          <Save className="w-3.5 h-3.5 text-sage shrink-0" />
          <span className="hidden sm:inline">Save</span>
        </button>

        <button
          id="btn-export-map"
          onClick={onOpenExport}
          className="cm-btn cm-btn-brass py-2 px-3 shrink-0 whitespace-nowrap"
          title="Export High-Resolution Map (PNG, JPG, Topo, Heightmap)"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Export Map</span>
        </button>

        {onSelectTheme && (
          <div className="hidden sm:block">
            <ThemeSwatches theme={uiTheme} onSelect={onSelectTheme} />
          </div>
        )}

        <button
          id="btn-toggle-layers-panel"
          onClick={onToggleLayersPanel}
          className={`cm-nav-btn w-8 px-0 justify-center ${isLayersPanelOpen ? 'is-active' : ''}`}
          title="Toggle Layers & Atmosphere Inspector"
        >
          <Layers className="w-4 h-4" />
        </button>

        <button
          id="btn-help-shortcuts"
          onClick={onOpenHelp}
          className="cm-nav-btn w-8 px-0 justify-center"
          title="Shortcuts & Tips (?)"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
});
