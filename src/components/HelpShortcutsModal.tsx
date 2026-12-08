/**
 * Cartomancer Fantasy Map Maker - Keyboard Shortcuts & User Guide Modal
 */

import React from 'react';
import { X, Keyboard, BookOpen, Compass, Layers, Sparkles } from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface HelpShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpShortcutsModal: React.FC<HelpShortcutsModalProps> = ({ isOpen, onClose }) => {
  useEscapeKey(onClose, isOpen);

  if (!isOpen) return null;

  const shortcuts = [
    { key: 'V', desc: 'Select & Move placed stamps, paths, or labels' },
    { key: 'M', desc: 'Landmass Sculptor (Add Land / Carve Ocean)' },
    { key: 'B', desc: 'Biome Texture Brush (Paint meadows, snow, sand, etc.)' },
    { key: 'E', desc: 'Elevation Sculptor (Contour heights & relief shading)' },
    { key: 'S', desc: 'Stamp Placement & Scatter Brush' },
    { key: 'P', desc: 'Path & River Pen (Draw rivers, roads, and borders)' },
    { key: 'T', desc: 'Text & Label Callouts (Fantasy typography)' },
    { key: 'G', desc: 'Map Tactical Grid (Square, Hex, Isometric)' },
    { key: 'X', desc: 'Eraser Tool' },
    { key: 'Ctrl + Z', desc: 'Undo last action' },
    { key: 'Ctrl + Y', desc: 'Redo last action' },
    { key: 'Ctrl + S', desc: 'Save map project to disk (.cartomancer.json)' },
    { key: 'Ctrl + O', desc: 'Open and load saved map project' },
    { key: 'Space + Drag', desc: 'Pan canvas smoothly across the world map' },
    { key: 'Scroll Wheel', desc: 'Focal Zoom (stays locked right under your mouse cursor)' },
    { key: 'Ctrl + / -', desc: 'Zoom In / Zoom Out' },
    { key: 'Ctrl + 0', desc: 'Reset Zoom (Shift+0 to Fit Map to Screen)' },
    { key: 'Delete / Backspace', desc: 'Delete currently selected stamp or text' },
  ];

  return (
    <div
      id="help-shortcuts-modal-backdrop"
      className="cm-overlay"
    >
      <div
        id="help-shortcuts-modal"
        className="cm-modal modal-shell max-w-2xl"
      >
        {/* Header */}
        <div className="cm-modal-header">
          <div className="flex items-center gap-3">
            <div className="cm-modal-medallion">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="cm-modal-title">
                Cartographer's Codex & Shortcuts
              </h2>
              <p className="cm-modal-subtitle">
                Master the hotkeys and techniques for swift, immersive worldbuilding
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="cm-modal-close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcuts list */}
        <div className="cm-modal-body flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {shortcuts.map((sc) => (
              <div
                key={sc.key}
                className="flex items-center justify-between p-2.5 rounded-lg bg-card border border-line shadow-xs"
              >
                <span className="text-xs text-ink-soft font-medium">{sc.desc}</span>
                <span className="cm-kbd ml-2 whitespace-nowrap text-brass">
                  {sc.key}
                </span>
              </div>
            ))}
          </div>

          {/* Worldbuilding Pro Tips */}
          <div className="mt-2 p-4 rounded-xl bg-[var(--sage-wash)] border border-[rgba(143,169,123,0.32)] text-xs text-ink-soft flex flex-col gap-2">
            <div className="flex items-center gap-2 font-bold text-sage">
              <Sparkles className="w-4 h-4" />
              <span>Worldbuilding Pro Tips:</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-ink-mute leading-relaxed">
              <li>
                <strong className="text-info">Scatter Brush:</strong> Switch the Stamp tool to "Scatter Brush" mode to swiftly paint dense mountain ranges or thick pine forests with automated scale and rotation variance!
              </li>
              <li>
                <strong className="text-info">Custom Assets:</strong> Click "Library" in the Stamp tool bar to upload your own custom trees, cities, and building blocks just like in Inkarnate!
              </li>
              <li>
                <strong className="text-info">Coastline Ripples:</strong> Adjust the Coastline Ripples setting in the Landmass Mask tool to create radiant, authentic sea foam lines along your shorelines.
              </li>
              <li>
                <strong className="text-info">Topography Mode:</strong> Click "Topography" in the top bar to inspect your map's elevation contour heatmap from deep sea trenches to alpine peaks.
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="cm-modal-footer justify-end">
          <button
            onClick={onClose}
            className="cm-btn cm-btn-brass"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
