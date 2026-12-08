/**
 * Cartomancer Fantasy Map Maker - Asset Library & Custom Asset / Folder Uploader
 * Supports single file, multiple files, and full folder imports with recursion,
 * automatic category classification, and throttled non-blocking processing to prevent freezing.
 */

import React, { useState, useRef, useMemo } from 'react';
import { StampAsset, StampCategory } from '../types';
import { DEFAULT_STAMP_ASSETS } from '../data/defaultAssets';
import { imageManager } from '../utils/imageManager';
import { formatTitle } from '../utils/dynamicAssetLoader';
import {
  X,
  Upload,
  Search,
  Trash2,
  FolderOpen,
  Sparkles,
  Check,
  FolderDown,
  Loader2,
  AlertCircle,
  Layers,
  StopCircle,
  Download,
  FileUp,
  Info,
  BookOpen,
  ChevronDown,
  ChevronUp,
  HardDrive,
  CheckCircle2,
  Star,
} from 'lucide-react';

interface AssetLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedAssetId: string;
  onSelectAsset: (asset: StampAsset) => void;
  customAssets: StampAsset[];
  onAddCustomAsset: (asset: StampAsset) => void;
  onAddCustomAssets?: (assets: StampAsset[]) => void;
  onDeleteCustomAsset: (assetId: string) => void;
  onClearAllCustomAssets?: () => void;
}

const BASE_CATEGORIES: { id: StampCategory | 'all' | 'favorites' | 'recent'; label: string }[] = [
  { id: 'all', label: 'All Assets' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'recent', label: 'Recently Used' },
  { id: 'trees', label: 'Trees & Flora' },
  { id: 'swamps', label: 'Swamps & Marshes' },
  { id: 'forts', label: 'Forts & Citadels' },
  { id: 'lakes', label: 'Lakes & Water Bodies' },
  { id: 'piers', label: 'Piers & Docks' },
  { id: 'camping_carriage', label: 'Camping & Carriages' },
  { id: 'castles', label: 'Castles & Spires' },
  { id: 'mountains', label: 'Mountains & Hills' },
  { id: 'settlements', label: 'Cities & Villages' },
  { id: 'building_blocks', label: 'Building Blocks' },
  { id: 'nature_props', label: 'Dungeons & Props' },
  { id: 'water_maritime', label: 'Ships & Maritime' },
  { id: 'decorations', label: 'Compass & Banners' },
  { id: 'custom', label: 'Custom Uploads' },
];

export const AssetLibraryModal: React.FC<AssetLibraryModalProps> = ({
  isOpen,
  onClose,
  selectedAssetId,
  onSelectAsset,
  customAssets,
  onAddCustomAsset,
  onAddCustomAssets,
  onDeleteCustomAsset,
  onClearAllCustomAssets,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<StampCategory | 'all' | 'favorites' | 'recent'>('all');
  const [favoriteAssetIds, setFavoriteAssetIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('cartomancer_favorite_assets') || '[]'); } catch { return []; }
  });
  const [recentAssetIds, setRecentAssetIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('cartomancer_recent_assets') || '[]'); } catch { return []; }
  });
  const [currentView, setCurrentView] = useState<'browser' | 'import'>(
    customAssets.length === 0 ? 'import' : 'browser'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadName, setUploadName] = useState('');
  const [uploadCategory, setUploadCategory] = useState<StampCategory>('custom');
  const [autoDetectCategories, setAutoDetectCategories] = useState(true);
  const [autoTrimBorders, setAutoTrimBorders] = useState(true);
  const [bakeGroundShadow, setBakeGroundShadow] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [visibleCount, setVisibleCount] = useState(48);

  // Reset pagination when category or search query changes
  React.useEffect(() => {
    setVisibleCount(48);
  }, [selectedCategory, searchQuery]);

  // Batch progress state
  const [isProcessing, setIsProcessing] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    current: number;
    total: number;
    currentFilename: string;
  } | null>(null);
  const cancelBatchRef = useRef(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const packInputRef = useRef<HTMLInputElement>(null);

  const [isPermanentizing, setIsPermanentizing] = useState(false);
  const [permanentizeMsg, setPermanentizeMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const allAssets = useMemo(() => [...DEFAULT_STAMP_ASSETS, ...customAssets], [customAssets]);

  const availableCategories = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of BASE_CATEGORIES) {
      map.set(c.id, c.label);
    }
    for (const a of allAssets) {
      if (a.category && !map.has(a.category)) {
        map.set(a.category, formatTitle(a.category));
      }
    }
    const list: { id: StampCategory | 'all' | 'favorites' | 'recent'; label: string }[] = [];
    for (const [id, label] of map.entries()) {
      list.push({ id: id as StampCategory, label });
    }
    return list;
  }, [allAssets]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allAssets.filter((asset) => {
      const matchesCategory =
        selectedCategory === 'all'
          ? true
          : selectedCategory === 'custom'
          ? asset.isCustom
          : selectedCategory === 'favorites'
          ? favoriteAssetIds.includes(asset.id)
          : selectedCategory === 'recent'
          ? recentAssetIds.includes(asset.id)
          : asset.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        asset.name.toLowerCase().includes(q) ||
        (asset.tags && asset.tags.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }, [allAssets, selectedCategory, searchQuery, favoriteAssetIds, recentAssetIds]);

  const toggleFavorite = (assetId: string) => {
    setFavoriteAssetIds((current) => {
      const next = current.includes(assetId) ? current.filter((id) => id !== assetId) : [...current, assetId];
      localStorage.setItem('cartomancer_favorite_assets', JSON.stringify(next));
      return next;
    });
  };

  const rememberRecent = (assetId: string) => {
    setRecentAssetIds((current) => {
      const next = [assetId, ...current.filter((id) => id !== assetId)].slice(0, 24);
      localStorage.setItem('cartomancer_recent_assets', JSON.stringify(next));
      return next;
    });
  };

  const displayedAssets = useMemo(
    () => filteredAssets.slice(0, visibleCount),
    [filteredAssets, visibleCount]
  );

  // Turn uploaded custom vault assets into permanent files in src/assets/stamps/<category>/
  const handlePermanentizeAssets = async () => {
    if (customAssets.length === 0) return;
    setIsPermanentizing(true);
    setPermanentizeMsg(null);

    try {
      const response = await fetch('/api/permanentize-assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assets: customAssets }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        const catDetails = Object.entries(data.categories || {})
          .map(([k, v]) => `${k} (${v})`)
          .join(', ');
        const successText = `Successfully placed ${data.savedCount} assets permanently into src/assets/stamps/! Categories: ${catDetails}`;
        setPermanentizeMsg({ type: 'success', text: successText });
        setUploadSuccessMsg(successText);
      } else {
        setPermanentizeMsg({ type: 'error', text: data.error || 'Server error occurred while saving.' });
      }
    } catch (err: any) {
      console.error('Error permanentizing assets:', err);
      setPermanentizeMsg({ type: 'error', text: `Failed to contact server: ${err.message}` });
    } finally {
      setIsPermanentizing(false);
    }
  };

  // Export custom vault as portable JSON pack
  const handleExportAssetPack = () => {
    if (customAssets.length === 0) return;
    const pack = {
      format: 'cartomancer_asset_pack',
      version: 1,
      createdAt: new Date().toISOString(),
      assetCount: customAssets.length,
      assets: customAssets,
    };
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cartomancer_asset_vault_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setUploadSuccessMsg(`Exported ${customAssets.length} custom assets to JSON vault pack!`);
  };

  // Import previously saved JSON asset pack
  const handleImportAssetPack = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const incoming: StampAsset[] = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed.assets)
          ? parsed.assets
          : [];
        if (incoming.length > 0) {
          commitNewAssets(incoming);
          setUploadSuccessMsg(`Successfully restored ${incoming.length} assets from vault pack!`);
        } else {
          alert('No valid stamp assets found in selected file.');
        }
      } catch (err) {
        console.error('Failed to parse asset pack JSON', err);
        alert('Invalid JSON file. Please provide a valid Cartomancer asset pack.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Safe Batch Adder
  const commitNewAssets = (newAssets: StampAsset[]) => {
    if (newAssets.length === 0) return;
    if (onAddCustomAssets) {
      onAddCustomAssets(newAssets);
    } else {
      newAssets.forEach((a) => onAddCustomAsset(a));
    }
    // Select the first imported asset for immediate use
    onSelectAsset(newAssets[0]);
  };

  // Process a list of File objects with non-blocking progress
  const processBatchQueue = async (
    items: { file: File; relativePath?: string }[],
    customSingleName?: string
  ) => {
    if (items.length === 0) return;

    setIsProcessing(true);
    cancelBatchRef.current = false;
    setBatchProgress({ current: 0, total: items.length, currentFilename: items[0].file.name });

    try {
      if (items.length === 1 && customSingleName) {
        // Single named asset
        const single = items[0];
        const asset = await imageManager.optimizeAndProcessImage(
          single.file,
          customSingleName,
          uploadCategory,
          1024,
          { autoTrim: autoTrimBorders, bakeGroundShadow }
        );
        commitNewAssets([asset]);
        setUploadName('');
        setUploadSuccessMsg(`Added "${asset.name}" to library!`);
      } else {
        // Batch folder or multiple files
        const processedAssets = await imageManager.processBatchAssets(items, {
          defaultCategory: uploadCategory,
          autoDetectCategory: autoDetectCategories,
          autoTrim: autoTrimBorders,
          bakeGroundShadow,
          shouldCancel: () => cancelBatchRef.current,
          onProgress: (current, total, currentFilename) => {
            setBatchProgress({ current, total, currentFilename });
          },
        });

        if (processedAssets.length > 0) {
          commitNewAssets(processedAssets);
          setUploadSuccessMsg(`Successfully imported ${processedAssets.length} assets!`);
        }
      }
    } catch (err) {
      console.error('Failed processing asset batch', err);
    } finally {
      setIsProcessing(false);
      setBatchProgress(null);
      setTimeout(() => setUploadSuccessMsg(''), 4000);
    }
  };

  // Handle Drag & Drop of single files, multiple files, or full folders
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);

    try {
      const extracted = await imageManager.extractFilesFromDataTransfer(e.dataTransfer);
      if (extracted.length > 0) {
        setCurrentView('import');
        processBatchQueue(extracted);
      }
    } catch (err) {
      console.error('Error reading dropped files/folders', err);
    }
  };

  // Handle File Input selection (Multiple Files)
  const handleFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const rawFiles = Array.from(e.target.files) as File[];
    const fileList = rawFiles.filter((f) => imageManager.isSupportedImageFile(f));
    const items = fileList.map((file) => ({ file, relativePath: file.name }));
    const singleName = fileList.length === 1 ? uploadName.trim() : undefined;
    processBatchQueue(items, singleName);
    e.target.value = ''; // Reset input
  };

  // Handle Folder Input selection (webkitdirectory)
  const handleFolderSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const rawFiles = Array.from(e.target.files) as File[];
    const fileList = rawFiles.filter((f) => imageManager.isSupportedImageFile(f));
    const items = fileList.map((file) => ({
      file,
      relativePath: (file as any).webkitRelativePath || file.name,
    }));
    processBatchQueue(items);
    e.target.value = ''; // Reset input
  };

  const handleCancelBatch = () => {
    cancelBatchRef.current = true;
  };

  if (!isOpen) return null;

  return (
    <div
      id="asset-library-modal-backdrop"
      className="cm-overlay"
    >
      <div
        id="asset-library-modal"
        className="cm-modal modal-shell max-w-5xl h-[90vh]"
      >
        {/* Header */}
        <div className="cm-modal-header">
          <div className="flex items-center gap-3">
            <div className="cm-modal-medallion">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="cm-modal-title">
                Cartographer's Stamp Vault
              </h2>
              <p className="cm-modal-subtitle">
                Place built-in world assets or import single stamps & complete asset pack folders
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

        {/* Main Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Category Sidebar */}
          <div className="w-56 cm-sidebar p-3 flex flex-col gap-1 overflow-y-auto border-r border-line bg-well">
            <span className="text-[11px] font-bold text-ink-mute tracking-wider uppercase px-2 mb-1">
              Asset Categories
            </span>
            {availableCategories.map((cat) => {
              const count =
                cat.id === 'all'
                  ? allAssets.length
                  : cat.id === 'custom'
                  ? customAssets.length
                  : allAssets.filter((a) => a.category === cat.id).length;

              const isSelected = currentView === 'browser' && selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setCurrentView('browser');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all text-left cursor-pointer ${
                    isSelected
                      ? 'bg-[linear-gradient(180deg,var(--brass-btn-from),var(--brass-btn-to))] text-[var(--text-on-accent)] font-bold shadow-xs'
                      : 'text-ink-mute hover:bg-card hover:text-ink'
                  }`}
                >
                  <span className="truncate">{cat.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isSelected ? 'bg-[rgba(42,29,12,0.18)] text-[var(--text-on-accent)] font-bold' : 'bg-[var(--brass-wash)] text-ink-mute'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            {/* Custom Upload Highlight Section */}
            <div className="mt-4 pt-3 border-t border-line flex flex-col gap-2">
              <button
                onClick={() => setCurrentView('import')}
                className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                  currentView === 'import'
                    ? 'bg-[var(--info-wash)] text-info ring-2 ring-[rgba(134,175,166,0.5)] shadow-md border border-[rgba(134,175,166,0.5)]'
                    : 'bg-card hover:bg-[var(--info-wash)] text-info border border-[rgba(134,175,166,0.45)] hover:border-info shadow-xs'
                }`}
              >
                <FolderDown className="w-3.5 h-3.5" />
                <span>Import Assets / Folder</span>
              </button>

              {/* Vault Pack Backup & Restore */}
              <div className="pt-1 flex items-center gap-1.5">
                <button
                  onClick={handleExportAssetPack}
                  disabled={customAssets.length === 0}
                  className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-[10px] font-semibold text-ink-soft bg-card hover:bg-well border border-line rounded-md transition-colors disabled:opacity-40 cursor-pointer shadow-xs"
                  title="Export custom vault as a single JSON file to your machine"
                >
                  <Download className="w-3 h-3 text-clay" />
                  <span>Export Pack</span>
                </button>
                <button
                  onClick={() => packInputRef.current?.click()}
                  className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-[10px] font-semibold text-ink-soft bg-card hover:bg-well border border-line rounded-md transition-colors cursor-pointer shadow-xs"
                  title="Load a previously saved JSON vault pack"
                >
                  <FileUp className="w-3 h-3 text-info" />
                  <span>Load Pack</span>
                </button>
              </div>

              {customAssets.length > 0 && onClearAllCustomAssets && (
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="w-full flex items-center justify-center gap-1 px-2 py-1.5 text-[11px] font-medium text-danger hover:bg-[var(--danger-wash)] border border-[rgba(210,112,94,0.28)] rounded-md transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear All Custom ({customAssets.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Content Area */}
          {currentView === 'import' ? (
            /* Dedicated Import Assets / Folder Studio */
            <div className="flex-1 flex flex-col p-5 overflow-y-auto pr-3">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-line">
                <div>
                  <h3 className="font-display font-bold text-base text-ink flex items-center gap-2">
                    <FolderDown className="w-5 h-5 text-info" />
                    <span>Import Assets & Stamp Folders</span>
                  </h3>
                  <p className="cm-modal-subtitle mt-0.5">
                    Batch import single stamp images or full directory packs with automatic folder classification.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSelectedCategory('custom');
                    setCurrentView('browser');
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-card hover:bg-well text-ink-soft font-semibold rounded-lg border border-line hover:border-[#c97b5a] text-xs shadow-xs transition-colors cursor-pointer"
                >
                  <span>Browse Custom Vault ({customAssets.length})</span>
                  <span className="text-clay font-bold">→</span>
                </button>
              </div>

              {/* Dynamic Folder Discovery Status Banner */}
              <div className="mb-4 p-3.5 rounded-xl bg-card border border-line flex items-start gap-3 shadow-xs">
                <FolderOpen className="w-5 h-5 text-info shrink-0 mt-0.5" />
                <div className="flex-1 text-xs text-ink-soft">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-ink">
                      Permanent Folder Auto-Discovery Active
                    </span>
                    <span className="text-[11px] cm-num px-2 py-0.5 rounded bg-[var(--sage-wash)] text-emerald-800 border border-emerald-200">
                      {DEFAULT_STAMP_ASSETS.length} Folder {DEFAULT_STAMP_ASSETS.length === 1 ? 'Asset' : 'Assets'} Loaded
                    </span>
                  </div>
                  <p className="mt-1 text-ink-mute leading-relaxed">
                    Any images dropped into <code className="px-1.5 py-0.5 rounded bg-[var(--brass-wash)] border border-[rgba(217,167,87,0.3)] text-brass cm-num text-[11px]">/src/assets/stamps/&lt;category&gt;/</code> in the code editor's file explorer are automatically discovered and registered as permanent built-in stamps with zero code changes required.
                  </p>
                </div>
              </div>

              {/* Hidden File and Folder Inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.svg"
                multiple
                className="hidden"
                onChange={handleFilesSelect}
              />
              <input
                ref={folderInputRef}
                type="file"
                // @ts-ignore - non-standard attributes for directory selection
                webkitdirectory=""
                directory=""
                multiple
                className="hidden"
                onChange={handleFolderSelect}
              />
              <input
                ref={packInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleImportAssetPack}
              />

              {/* Non-Blocking Batch Progress Card */}
              {isProcessing && batchProgress && (
                <div className="mb-4 p-4 rounded-xl bg-[linear-gradient(90deg,var(--surface-2),var(--surface-1))] from-[#FFF8E7] to-[#f8efd9] border-2 border-info/60 shadow-md">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 text-info animate-spin" />
                      <span className="font-bold text-xs text-ink">
                        Importing Assets ({batchProgress.current} / {batchProgress.total})
                      </span>
                      <span className="cm-panel-subtitle truncate max-w-xs cm-num">
                        {batchProgress.currentFilename}
                      </span>
                    </div>
                    <button
                      onClick={handleCancelBatch}
                      className="flex items-center gap-1 text-xs text-danger hover:text-rose-900 bg-[var(--danger-wash)] hover:bg-[var(--danger-wash)] px-2.5 py-1 rounded-md border border-[rgba(210,112,94,0.32)] font-semibold cursor-pointer transition-colors"
                    >
                      <StopCircle className="w-3.5 h-3.5" />
                      <span>Stop Import</span>
                    </button>
                  </div>

                  <div className="w-full h-2.5 bg-well rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[linear-gradient(90deg,var(--info-wash),var(--terracotta-wash))] transition-all duration-150"
                      style={{
                        width: `${Math.round((batchProgress.current / Math.max(1, batchProgress.total)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Success Banner */}
              {uploadSuccessMsg && (
                <div className="mb-4 p-3 bg-[var(--sage-wash)] border border-[rgba(143,169,123,0.4)] rounded-xl flex items-center justify-between text-xs text-emerald-900 shadow-xs animate-in fade-in">
                  <div className="flex items-center gap-2 font-semibold">
                    <Check className="w-4 h-4 text-sage shrink-0" />
                    <span>{uploadSuccessMsg}</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedCategory('custom');
                      setCurrentView('browser');
                    }}
                    className="px-2.5 py-1 bg-sage-deep hover:bg-emerald-700 text-ink font-bold rounded cursor-pointer"
                  >
                    View in Custom Vault →
                  </button>
                </div>
              )}

              {/* Large Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`p-6 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center gap-4 ${
                  dragActive
                    ? 'border-info bg-[#86afa6]/10 scale-[1.01]'
                    : 'border-line bg-card shadow-xs'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-[#86afa6]/15 border border-info/30 flex items-center justify-center text-info shadow-xs">
                  <FolderDown className="w-7 h-7" />
                </div>

                <div>
                  <h4 className="font-bold text-sm text-ink">
                    Drag & Drop Stamp Files or Entire Folders Here
                  </h4>
                  <p className="cm-modal-subtitle mt-1 max-w-md mx-auto">
                    Drop single images, packs, or folders. Transparent backgrounds are preserved, and subdirectories can automatically map to categories.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-4 py-2 bg-card hover:bg-well text-ink font-bold border-2 border-line hover:border-info rounded-xl text-xs shadow-xs transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <Upload className="w-4 h-4 text-info" />
                    <span>Browse Files</span>
                  </button>

                  <button
                    onClick={() => folderInputRef.current?.click()}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-4 py-2 bg-[linear-gradient(180deg,var(--brass-btn-from),var(--brass-btn-to))] hover:brightness-105 text-[var(--text-on-accent)] font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <FolderOpen className="w-4 h-4" />
                    <span>Import Entire Folder</span>
                  </button>
                </div>
              </div>

              {/* Classification Settings Card */}
              <div className="mt-4 p-4 rounded-xl bg-card border border-line flex flex-col gap-3">
                <div className="text-xs font-bold text-ink uppercase tracking-wider text-[11px]">
                  Import Options & Category Mapping
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-soft">
                  <label className="flex items-center gap-2 cursor-pointer font-medium select-none">
                    <input
                      id="chk-auto-detect-categories"
                      type="checkbox"
                      checked={autoDetectCategories}
                      onChange={(e) => setAutoDetectCategories(e.target.checked)}
                      className="rounded text-info focus:ring-[#86afa6]"
                    />
                    <span>Auto-classify into categories from subfolder names (e.g. /mountains, /trees, /castles)</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <span className="text-ink-mute font-medium">Default Category:</span>
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value as StampCategory)}
                      className="bg-well border border-line rounded-lg px-2.5 py-1 text-xs text-ink focus:outline-none focus:border-brass cursor-pointer font-medium"
                    >
                      <option value="custom">General Custom</option>
                      <option value="trees">Trees & Flora</option>
                      <option value="swamps">Swamps & Marshes</option>
                      <option value="forts">Forts & Citadels</option>
                      <option value="lakes">Lakes & Water Bodies</option>
                      <option value="piers">Piers & Docks</option>
                      <option value="camping_carriage">Camping & Carriages</option>
                      <option value="castles">Castles & Spires</option>
                      <option value="mountains">Mountains & Hills</option>
                      <option value="settlements">Cities / Villages</option>
                      <option value="building_blocks">Building Blocks</option>
                      <option value="nature_props">Nature & Dungeons</option>
                      <option value="water_maritime">Ships & Maritime</option>
                      <option value="decorations">Compass & Banners</option>
                    </select>
                  </div>
                </div>

                {/* AI Pipeline Extraction Enhancements */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2.5 border-t border-line text-xs text-ink-soft">
                  <label className="flex items-center gap-2 cursor-pointer font-medium select-none bg-well px-2.5 py-2 rounded-lg border border-line">
                    <input
                      id="chk-auto-trim-borders"
                      type="checkbox"
                      checked={autoTrimBorders}
                      onChange={(e) => setAutoTrimBorders(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-brass"
                    />
                    <span>Auto-trim transparent borders (tight AI extract crop)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium select-none bg-well px-2.5 py-2 rounded-lg border border-line">
                    <input
                      id="chk-bake-ground-shadow"
                      type="checkbox"
                      checked={bakeGroundShadow}
                      onChange={(e) => setBakeGroundShadow(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-brass"
                    />
                    <span>Bake contact ground-shadow on import</span>
                  </label>
                </div>

                <div className="pt-2 border-t border-line flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-ink-mute font-medium">Single Asset Name (optional):</span>
                    <input
                      type="text"
                      placeholder="Custom stamp name"
                      value={uploadName}
                      onChange={(e) => setUploadName(e.target.value)}
                      className="bg-well border border-line rounded-lg px-2.5 py-1 text-xs text-ink focus:outline-none focus:border-brass w-48"
                    />
                  </div>
                  <span className="text-[11px] text-ink-mute">
                    Supports PNG, SVG, WebP, JPG
                  </span>
                </div>
              </div>

              {/* Permanentize Custom Assets to src/assets/stamps/ */}
              {customAssets.length > 0 && (
                <div className="mt-4 p-4 rounded-xl bg-[linear-gradient(90deg,var(--surface-2),var(--surface-1))] from-amber-500/10 via-orange-500/10 to-amber-500/10 border-2 border-[rgba(217,167,87,0.32)] flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[linear-gradient(160deg,var(--surface-2),var(--surface-1))] from-[#c97b5a] to-[#FEB47B] text-ink flex items-center justify-center shrink-0 shadow-xs">
                      <HardDrive className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-ink flex items-center gap-2">
                        <span>Save to Permanent Categories (src/assets/stamps/)</span>
                        <span className="bg-[var(--brass-wash)] text-brass border border-[rgba(217,167,87,0.4)] text-[10px] cm-num px-2 py-0.5 rounded-full font-bold">
                          {customAssets.length} Ready
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-mute mt-0.5 max-w-xl">
                        Turn all your uploaded assets into permanent project files in <code className="bg-card px-1 py-0.5 rounded cm-num text-[10px] border border-[rgba(217,167,87,0.3)]">src/assets/stamps/&lt;category&gt;/</code>. They will be auto-categorized by name (Trees, Swamps, Forts, Lakes, Piers, Camping, etc.) and permanently integrated.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handlePermanentizeAssets}
                      disabled={isPermanentizing}
                      className="flex items-center gap-1.5 px-4 py-2 bg-[var(--terracotta-wash)] hover:from-[#f06d4e] hover:to-[#be3e0c] text-ink font-bold rounded-lg text-xs shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                    >
                      {isPermanentizing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Saving Files...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-[var(--chip-ink-fg)]" />
                          <span>Save to Permanent Folders</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Permanentize status alert */}
              {permanentizeMsg && (
                <div
                  className={`mt-2 p-3 rounded-xl border text-xs flex items-center justify-between ${
                    permanentizeMsg.type === 'success'
                      ? 'bg-[var(--sage-wash)] border-[rgba(143,169,123,0.4)] text-emerald-900'
                      : 'bg-[var(--danger-wash)] border-[rgba(210,112,94,0.32)] text-rose-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {permanentizeMsg.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{permanentizeMsg.text}</span>
                  </div>
                  {permanentizeMsg.type === 'success' && onClearAllCustomAssets && (
                    <button
                      onClick={() => {
                        onClearAllCustomAssets();
                        setPermanentizeMsg(null);
                      }}
                      className="px-2.5 py-1 bg-card hover:bg-[var(--sage-wash)] text-emerald-800 font-bold rounded border border-[rgba(143,169,123,0.4)] text-[11px] cursor-pointer"
                      title="Clear custom uploads now that they exist as permanent assets"
                    >
                      Clear Uploads Vault (Now Built-in)
                    </button>
                  )}
                </div>
              )}

              {/* Confirmation Banner for Clearing Custom Stamps */}
              {showConfirmClear && (
                <div className="mt-4 p-3 bg-[var(--danger-wash)] border border-[rgba(210,112,94,0.32)] rounded-xl flex items-center justify-between text-xs text-rose-900">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Are you sure you want to remove all {customAssets.length} custom stamps from your vault?</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (onClearAllCustomAssets) onClearAllCustomAssets();
                        setShowConfirmClear(false);
                        setUploadSuccessMsg('Cleared custom stamps.');
                      }}
                      className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-ink font-bold rounded cursor-pointer"
                    >
                      Yes, Delete All
                    </button>
                    <button
                      onClick={() => setShowConfirmClear(false)}
                      className="px-2.5 py-1 bg-card hover:bg-well text-ink-soft rounded border border-line cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Preview of loaded custom assets */}
              {customAssets.length > 0 && (
                <div className="mt-4 p-4 rounded-xl bg-card border border-line">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-xs font-bold text-ink flex items-center gap-2">
                      <span>Currently Loaded in Custom Vault</span>
                      <span className="bg-well text-ink-soft text-[10px] cm-num px-2 py-0.5 rounded-full font-bold">
                        {customAssets.length} assets
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedCategory('custom');
                        setCurrentView('browser');
                      }}
                      className="text-xs text-info hover:text-info font-bold cursor-pointer"
                    >
                      Surf All Custom Assets →
                    </button>
                  </div>

                  <div className="flex items-center gap-3 overflow-x-auto pb-1">
                    {customAssets.slice(-8).map((asset) => (
                      <div
                        key={asset.id}
                        onClick={() => {
                          onSelectAsset(asset);
                          onClose();
                        }}
                        className="shrink-0 w-16 h-16 rounded-lg bg-card border border-line hover:border-info p-1 flex flex-col items-center justify-center cursor-pointer shadow-xs hover:shadow-xs transition-all group"
                        title={asset.name}
                      >
                        <div className="w-10 h-10 flex items-center justify-center group-hover:scale-105 transition-transform">
                          {asset.imageUrl ? (
                            <img
                              src={asset.imageUrl}
                              alt={asset.name}
                              className="max-w-full max-h-full object-contain"
                              referrerPolicy="no-referrer"
                            />
                          ) : asset.svgData ? (
                            <div
                              className="w-full h-full flex items-center justify-center"
                              dangerouslySetInnerHTML={{ __html: asset.svgData }}
                            />
                          ) : null}
                        </div>
                        <span className="text-[9px] text-ink-mute truncate w-full text-center mt-0.5">
                          {asset.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Asset Pack Vault Backup & Restore Card */}
              <div className="mt-4 p-4 rounded-xl bg-card border border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#c97b5a]/10 border border-[rgba(201,123,90,0.3)] flex items-center justify-center text-clay shrink-0">
                    <Download className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-ink">
                      Vault Pack Backup & Portability (.json)
                    </div>
                    <div className="text-[11px] text-ink-mute">
                      Export your entire collection of custom stamps into a single portable file, or reload one anytime.
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleExportAssetPack}
                    disabled={customAssets.length === 0}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-card hover:bg-well text-ink font-semibold rounded-lg border border-line text-xs shadow-xs transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-clay" />
                    <span>Export Pack ({customAssets.length})</span>
                  </button>

                  <button
                    onClick={() => packInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--info-wash)] hover:from-[#00a9e0] hover:to-[#0086b3] text-ink font-semibold rounded-lg text-xs shadow-xs transition-colors cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    <span>Import Pack (.json)</span>
                  </button>
                </div>
              </div>

              {/* Collapsible Guide: How to Add Your AI-Extracted Assets */}
              <div className="mt-4 rounded-xl border border-line bg-band/80 overflow-hidden text-xs">
                <button
                  onClick={() => setShowGuide((prev) => !prev)}
                  className="w-full px-4 py-3 flex items-center justify-between font-bold text-ink hover:bg-well/60 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-info" />
                    <span>Guide: How to Add Your AI-Extracted Assets from Your Machine</span>
                  </div>
                  {showGuide ? (
                    <ChevronUp className="w-4 h-4 text-ink-mute" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink-mute" />
                  )}
                </button>

                {showGuide && (
                  <div className="px-4 pb-4 pt-1 text-ink-soft space-y-2.5 border-t border-line bg-card">
                    <div className="flex items-start gap-2">
                      <span className="font-bold text-clay shrink-0">1. Format & Transparency:</span>
                      <span>
                        Save your extracted assets as <strong>PNG</strong> or <strong>WebP</strong> with transparent alpha backgrounds (ideal resolutions: 256×256 up to 1024×1024).
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-clay shrink-0">2. Automatic Folder Classification:</span>
                      <span>
                        If your extraction script created subdirectories (e.g. <code className="bg-well px-1 py-0.5 rounded text-[10px]">mountains/</code>, <code className="bg-well px-1 py-0.5 rounded text-[10px]">trees/</code>, <code className="bg-well px-1 py-0.5 rounded text-[10px]">settlements/</code>, <code className="bg-well px-1 py-0.5 rounded text-[10px]">castles/</code>), simply click <strong>Import Entire Folder</strong> or drag the parent folder into the drop zone. Cartomancer automatically parses the folder names and organizes each asset into the matching category tab.
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-clay shrink-0">3. Local Persistence:</span>
                      <span>
                        Assets are indexed into your browser's local IndexedDB database. They survive page refreshes and browser restarts without sending any data over external networks.
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-clay shrink-0">4. Project Portability & Backup:</span>
                      <span>
                        Use <strong>Export Pack (.json)</strong> anytime to back up all your loaded assets into a single JSON file. You can load this file onto another browser or machine instantly with <strong>Import Pack</strong>.
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-clay shrink-0">5. Permanent Folder Auto-Discovery (Zero Code):</span>
                      <span>
                        Place any image files directly into the project's <code className="bg-well px-1 py-0.5 rounded text-[10px]">/src/assets/stamps/&lt;category&gt;/</code> directory (e.g. <code className="bg-well px-1 py-0.5 rounded text-[10px]">mountains/</code>, <code className="bg-well px-1 py-0.5 rounded text-[10px]">trees/</code>, <code className="bg-well px-1 py-0.5 rounded text-[10px]">castles/</code>). Cartomancer automatically indexes them, derives their names and categories, and bundles them permanently into the application without editing any code files.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Asset Browser View */
            <div
              className="flex-1 flex flex-col p-5 overflow-hidden relative"
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
            >
              {/* Drag Overlay if dragged while in browser mode */}
              {dragActive && (
                <div className="absolute inset-4 rounded-xl border-3 border-dashed border-info bg-card/95 backdrop-blur-xs flex flex-col items-center justify-center gap-3 z-20 shadow-2xl animate-in fade-in">
                  <div className="w-16 h-16 rounded-2xl bg-[#86afa6]/15 flex items-center justify-center text-info">
                    <FolderDown className="w-8 h-8 animate-bounce" />
                  </div>
                  <div className="font-display font-bold text-base text-ink">
                    Drop Stamp Files or Folders Here
                  </div>
                  <div className="cm-modal-subtitle max-w-sm text-center">
                    Release to batch-process and import stamps directly into your custom vault.
                  </div>
                </div>
              )}

              {/* Search & Status Bar */}
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder={
                      selectedCategory === 'custom'
                        ? 'Search custom uploaded stamps...'
                        : 'Search assets by name or tag (e.g., castle, pine, wall, ship)...'
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-well border border-line rounded-lg pl-9 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-faint focus:outline-none focus:border-brass transition-colors"
                  />
                </div>

                <div className="flex items-center gap-2">
                  {selectedCategory === 'custom' && customAssets.length > 0 && (
                    <button
                      onClick={handlePermanentizeAssets}
                      disabled={isPermanentizing}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--terracotta-wash)] hover:from-[#f06d4e] hover:to-[#be3e0c] text-ink font-bold rounded-lg text-xs shadow-xs transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                      title="Save all custom uploads permanently into src/assets/stamps/<category>/"
                    >
                      {isPermanentizing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <HardDrive className="w-3.5 h-3.5" />
                          <span>Make Permanent ({customAssets.length})</span>
                        </>
                      )}
                    </button>
                  )}

                  {selectedCategory === 'custom' && (
                    <button
                      onClick={() => setCurrentView('import')}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--info-wash)] hover:from-[#00a9e0] hover:to-[#0086b3] text-ink font-bold rounded-lg text-xs shadow-xs transition-all cursor-pointer active:scale-95"
                      title="Open asset uploader to add more stamps"
                    >
                      <FolderDown className="w-3.5 h-3.5" />
                      <span>Import Assets / Folder</span>
                    </button>
                  )}

                  {uploadSuccessMsg && (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-800 bg-[var(--sage-wash)] border border-[rgba(143,169,123,0.4)] px-3 py-1.5 rounded-lg font-semibold shadow-xs animate-in fade-in">
                      <Check className="w-3.5 h-3.5 text-sage" />
                      <span>{uploadSuccessMsg}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Active Category Heading for Custom Uploads */}
              {selectedCategory === 'custom' && (
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-line text-xs">
                  <div className="flex items-center gap-2 text-ink-soft">
                    <span className="font-bold text-ink font-display">Custom Uploads Vault</span>
                    <span className="text-[11px] text-ink-mute bg-well px-2 py-0.5 rounded-full font-semibold">
                      {filteredAssets.length} stamp{filteredAssets.length !== 1 ? 's' : ''} available
                    </span>
                  </div>
                  <span className="text-[11px] text-ink-mute italic">
                    Click any stamp to select and place on canvas
                  </span>
                </div>
              )}

              {/* Asset Cards Grid - Full 100% Height */}
              <div className="flex-1 overflow-y-auto pr-1">
                {filteredAssets.length === 0 ? (
                  <div className="h-64 flex flex-col items-center justify-center text-ink-mute gap-3 text-center px-4">
                    <div className="w-12 h-12 rounded-xl bg-[#c97b5a]/15 text-clay flex items-center justify-center">
                      <FolderOpen className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-ink mb-1">
                        {allAssets.length === 0
                          ? 'Your Stamp Vault is Ready for Your Assets'
                          : selectedCategory === 'custom'
                          ? 'No Custom Stamps in Vault Yet'
                          : 'No assets found matching your criteria'}
                      </div>
                      <div className="cm-modal-subtitle max-w-sm">
                        {allAssets.length === 0
                          ? 'All testing assets have been removed. Click below to import your self-made AI-extracted PNGs, WebPs, or entire asset folders!'
                          : selectedCategory === 'custom'
                          ? 'Click "Import Assets / Folder" to import your own PNG, WebP, SVG stamps or full folders into this vault.'
                          : 'Try clearing your search query or choosing another category from the sidebar.'}
                      </div>
                    </div>
                    {(allAssets.length === 0 || selectedCategory === 'custom') && (
                      <button
                        onClick={() => setCurrentView('import')}
                        className="flex items-center gap-2 px-4 py-2 bg-[var(--info-wash)] hover:from-[#00a9e0] hover:to-[#0086b3] text-ink font-bold rounded-lg text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                      >
                        <FolderDown className="w-4 h-4" />
                        <span>Open Asset & Folder Importer</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {displayedAssets.map((asset) => {
                        const isSelected = selectedAssetId === asset.id;

                        return (
                          <div
                            key={asset.id}
                            onClick={() => {
                              rememberRecent(asset.id);
                              onSelectAsset(asset);
                              onClose();
                            }}
                            className={`group relative flex flex-col items-center justify-between p-3 rounded-xl border transition-all cursor-pointer bg-card hover:bg-well shadow-xs hover:shadow-md ${
                              isSelected
                                ? 'border-info ring-2 ring-[#86afa6]/40 bg-[#86afa6]/10'
                                : 'border-line hover:border-info/60'
                            }`}
                          >
                            {/* Preview Icon */}
                            <div className="w-20 h-20 flex items-center justify-center my-1 group-hover:scale-105 transition-transform">
                              {asset.imageUrl ? (
                                <img
                                  src={asset.imageUrl}
                                  alt={asset.name}
                                  loading="lazy"
                                  decoding="async"
                                  className="max-w-full max-h-full object-contain filter drop-shadow-md"
                                  referrerPolicy="no-referrer"
                                />
                              ) : asset.svgData ? (
                                <div
                                  className="w-full h-full flex items-center justify-center filter drop-shadow-md"
                                  dangerouslySetInnerHTML={{ __html: asset.svgData }}
                                />
                              ) : null}
                            </div>

                            {/* Name & Badge */}
                            <div className="w-full text-center mt-2">
                              <div className="text-xs font-bold text-ink truncate" title={asset.name}>
                                {asset.name}
                              </div>
                              <div className="text-[10px] text-ink-mute capitalize truncate flex items-center justify-center gap-1">
                                {asset.isCustom && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#86afa6]" />
                                )}
                                <span>{asset.category.replace('_', ' ')}</span>
                              </div>
                            </div>

                            <button
                              onClick={(e) => { e.stopPropagation(); toggleFavorite(asset.id); }}
                              className={`absolute top-2 left-2 rounded p-1 border transition-opacity ${favoriteAssetIds.includes(asset.id) ? 'bg-[var(--brass-wash)] text-amber-600 border-[rgba(217,167,87,0.4)] opacity-100' : 'bg-card text-ink-faint border-line opacity-0 group-hover:opacity-100'}`}
                              title={favoriteAssetIds.includes(asset.id) ? 'Remove favorite' : 'Add favorite'}
                            >
                              <Star className="w-3.5 h-3.5" fill={favoriteAssetIds.includes(asset.id) ? 'currentColor' : 'none'} />
                            </button>

                            {/* Custom asset delete button */}
                            {asset.isCustom && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteCustomAsset(asset.id);
                                }}
                                className="absolute top-2 right-2 p-1 rounded bg-[var(--danger-wash)] hover:bg-rose-200 text-danger border border-[rgba(210,112,94,0.32)] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                title="Delete custom stamp"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Progressive Chunk Loader */}
                    {visibleCount < filteredAssets.length && (
                      <div className="flex items-center justify-center gap-3 py-4 border-t border-line">
                        <button
                          onClick={() => setVisibleCount((prev) => Math.min(filteredAssets.length, prev + 48))}
                          className="px-5 py-2 bg-card hover:bg-[var(--brass-wash)] text-brass border border-line hover:border-brass-bright font-bold rounded-xl text-xs shadow-xs cursor-pointer transition-all active:scale-95 flex items-center gap-2"
                        >
                          <span>Load Next 48 Stamps</span>
                          <span className="text-[10px] text-ink-faint cm-num">
                            ({filteredAssets.length - visibleCount} remaining)
                          </span>
                        </button>
                        <button
                          onClick={() => setVisibleCount(filteredAssets.length)}
                          className="px-4 py-2 bg-band hover:bg-well text-ink-soft font-medium rounded-xl text-xs border border-line cursor-pointer transition-all"
                        >
                          Load All ({filteredAssets.length})
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="cm-modal-footer cm-modal-subtitle font-medium">
          <div className="flex items-center gap-3">
            <span>
              Showing <span className="font-bold text-clay">{displayedAssets.length}</span> of <span className="font-bold text-ink">{filteredAssets.length}</span> stamps in vault
            </span>
            {customAssets.length > 0 && (
              <span className="text-ink-mute">
                (<span className="font-bold text-info">{customAssets.length}</span> custom uploads)
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-card hover:bg-well text-ink font-semibold rounded-lg border border-line transition-colors shadow-xs cursor-pointer"
          >
            Close Vault
          </button>
        </div>
      </div>
    </div>
  );
};
