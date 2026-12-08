import React from 'react';
import {
  ArrowUpToLine,
  ArrowDownToLine,
  Copy,
  Trash2,
  Lock,
  Unlock,
  Group,
  Ungroup,
  ClipboardCopy,
  ClipboardPaste,
  FlipHorizontal,
  Maximize2,
} from 'lucide-react';

interface CanvasContextMenuProps {
  position: { x: number; y: number } | null;
  /** When false the menu is positioned relative to the canvas viewport. */
  clampToViewport?: boolean;
  hasSelection: boolean;
  isStampSelected: boolean;
  isMultiStampSelected: boolean;
  isGrouped: boolean;
  isLocked: boolean;
  hasStyleClipboard: boolean;
  onClose: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onFlipX: () => void;
  onGroup: () => void;
  onUngroup: () => void;
  onToggleLock: () => void;
  onCopyStyle: () => void;
  onPasteStyle: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onFitToScreen: () => void;
}

export const CanvasContextMenu: React.FC<CanvasContextMenuProps> = ({
  position,
  clampToViewport = true,
  hasSelection,
  isStampSelected,
  isMultiStampSelected,
  isGrouped,
  isLocked,
  hasStyleClipboard,
  onClose,
  onBringToFront,
  onSendToBack,
  onFlipX,
  onGroup,
  onUngroup,
  onToggleLock,
  onCopyStyle,
  onPasteStyle,
  onDuplicate,
  onDelete,
  onFitToScreen,
}) => {
  if (!position) return null;

  const menuX = clampToViewport
    ? Math.min(window.innerWidth - 220, Math.max(12, position.x))
    : Math.max(12, position.x);
  const menuY = clampToViewport
    ? Math.min(window.innerHeight - 320, Math.max(12, position.y))
    : Math.max(12, position.y);

  const runAction = (fn: () => void) => {
    fn();
    onClose();
  };

  return (
    <div
      id="canvas-right-click-menu"
      style={{ transform: `translate3d(${menuX}px, ${menuY}px, 0)` }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`${clampToViewport ? 'fixed' : 'absolute'} top-0 left-0 z-50 w-52 py-1.5 rounded-xl overflow-hidden text-xs select-none`}
    >
      {hasSelection ? (
        <>
          {isStampSelected && (
            <>
              <button
                type="button"
                onClick={() => runAction(onBringToFront)}
                className="cm-menu-item px-3 py-1.5 justify-between rounded-none"
              >
                <span className="flex items-center gap-2">
                  <ArrowUpToLine className="w-3.5 h-3.5 text-brass" />
                  Bring to Front
                </span>
                <span className="text-[10px] text-ink-faint cm-num">]</span>
              </button>
              <button
                type="button"
                onClick={() => runAction(onSendToBack)}
                className="cm-menu-item px-3 py-1.5 justify-between rounded-none"
              >
                <span className="flex items-center gap-2">
                  <ArrowDownToLine className="w-3.5 h-3.5 text-ink-faint" />
                  Send to Back
                </span>
                <span className="text-[10px] text-ink-faint cm-num">[</span>
              </button>
              <button
                type="button"
                disabled={isLocked}
                onClick={() => runAction(onFlipX)}
                className="cm-menu-item px-3 py-1.5 justify-between rounded-none disabled:opacity-40"
              >
                <span className="flex items-center gap-2">
                  <FlipHorizontal className="w-3.5 h-3.5 text-info" />
                  Flip Horizontal
                </span>
                <span className="text-[10px] text-ink-faint cm-num">X</span>
              </button>

              <div className="my-1 border-t border-line" aria-hidden="true" />

              {isMultiStampSelected && (
                <button
                  type="button"
                  onClick={() => runAction(onGroup)}
                  className="cm-menu-item px-3 py-1.5 gap-2 rounded-none text-info"
                >
                  <Group className="w-3.5 h-3.5" />
                  Group Selected Stamps
                </button>
              )}
              {isGrouped && (
                <button
                  type="button"
                  onClick={() => runAction(onUngroup)}
                  className="cm-menu-item px-3 py-1.5 gap-2 rounded-none text-brass"
                >
                  <Ungroup className="w-3.5 h-3.5" />
                  Ungroup Stamps
                </button>
              )}

              <button
                type="button"
                onClick={() => runAction(onCopyStyle)}
                className="cm-menu-item px-3 py-1.5 gap-2 rounded-none"
              >
                <ClipboardCopy className="w-3.5 h-3.5 text-sage" />
                Copy Visual Style
              </button>
              <button
                type="button"
                disabled={!hasStyleClipboard || isLocked}
                onClick={() => runAction(onPasteStyle)}
                className="cm-menu-item px-3 py-1.5 gap-2 rounded-none disabled:opacity-40"
              >
                <ClipboardPaste className="w-3.5 h-3.5 text-sage" />
                Paste Visual Style
              </button>

              <div className="my-1 border-t border-line" aria-hidden="true" />
            </>
          )}

          <button
            type="button"
            onClick={() => runAction(onToggleLock)}
            className="cm-menu-item px-3 py-1.5 gap-2 rounded-none"
          >
            {isLocked ? (
              <>
                <Unlock className="w-3.5 h-3.5 text-brass" />
                <span>Unlock Object</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-ink-faint" />
                <span>Lock Position</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => runAction(onDuplicate)}
            className="cm-menu-item px-3 py-1.5 gap-2 rounded-none"
          >
            <Copy className="w-3.5 h-3.5 text-ink-soft" />
            Duplicate
          </button>

          <button
            type="button"
            disabled={isLocked}
            onClick={() => runAction(onDelete)}
            className="w-full px-3 py-1.5 hover:bg-[var(--danger-wash)] text-danger flex items-center justify-between text-left cursor-pointer transition-colors disabled:opacity-40"
          >
            <span className="flex items-center gap-2">
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </span>
            <span className="text-[10px] cm-num">Del</span>
          </button>
        </>
      ) : (
        <>
          <div className="px-3 py-1 text-[10px] text-ink-faint font-semibold">Canvas Quick Actions</div>
          {hasStyleClipboard && (
            <div className="px-3 py-1 text-[10px] text-sage">Style copied in clipboard</div>
          )}
          <button
            type="button"
            onClick={() => runAction(onFitToScreen)}
            className="cm-menu-item px-3 py-1.5 gap-2 rounded-none"
          >
            <Maximize2 className="w-3.5 h-3.5 text-brass" />
            Fit Map to Screen
          </button>
        </>
      )}
    </div>
  );
};
