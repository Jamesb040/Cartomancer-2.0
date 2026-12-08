/**
 * Cartomancer Fantasy Map Maker - Map & Image Import / Outline Extraction Modal
 * Allows uploading PNG/JPG images to extract terrain outlines as landmass masks,
 * or load them as reference trace blueprints to draw upon.
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Upload,
  Layers,
  Sparkles,
  Sliders,
  Check,
  RotateCcw,
  Eye,
  SlidersHorizontal,
  Compass,
  FileUp,
  Paintbrush,
} from 'lucide-react';
import { ReferenceMapConfig, ImportedMapLayer } from '../types';

interface MapImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  canvasWidth: number;
  canvasHeight: number;
  onApplyExtractedMask: (maskCanvasData: ImageData) => void;
  onSetReferenceMap: (config: ReferenceMapConfig) => void;
  onSetImportedMapLayer: (config: ImportedMapLayer) => void;
  onApplyBaseTextureImage: (imgElement: HTMLImageElement) => void;
  onCreateSampledTexture: (imageUrl: string, patternScale: number, target: 'land' | 'water') => void;
}

export const MapImportModal: React.FC<MapImportModalProps> = ({
  isOpen,
  onClose,
  canvasWidth,
  canvasHeight,
  onApplyExtractedMask,
  onSetReferenceMap,
  onSetImportedMapLayer,
  onApplyBaseTextureImage,
  onCreateSampledTexture,
}) => {
  const [activeMode, setActiveMode] = useState<'extract_outline' | 'reference_trace' | 'finished_map' | 'base_texture' | 'sampled_brush'>('extract_outline');
  const [sampleCrop, setSampleCrop] = useState(0.35);
  const [sampleOffsetX, setSampleOffsetX] = useState(0.5);
  const [sampleOffsetY, setSampleOffsetY] = useState(0.5);
  const [sampleTileScale, setSampleTileScale] = useState(64);
  const [sampleTarget, setSampleTarget] = useState<'land' | 'water'>('land');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Extraction Settings
  const [threshold, setThreshold] = useState<number>(128);
  const [invertMask, setInvertMask] = useState<boolean>(false);
  const [useAlphaChannel, setUseAlphaChannel] = useState<boolean>(false);
  const [smoothing, setSmoothing] = useState<boolean>(true);

  // Reference Blueprint Settings
  const [refOpacity, setRefOpacity] = useState<number>(0.45);
  const [refBlendMode, setRefBlendMode] = useState<ReferenceMapConfig['blendMode']>('multiply');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const originalCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  // Handle file select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Process and update extraction preview whenever image or settings change
  const updateExtractionPreview = useCallback(() => {
    const img = loadedImageRef.current;
    if (!img) return;

    const origCanvas = originalCanvasRef.current;
    const prevCanvas = previewCanvasRef.current;
    if (!origCanvas || !prevCanvas) return;

    origCanvas.width = canvasWidth;
    origCanvas.height = canvasHeight;
    prevCanvas.width = canvasWidth;
    prevCanvas.height = canvasHeight;

    const oCtx = origCanvas.getContext('2d');
    const pCtx = prevCanvas.getContext('2d');
    if (!oCtx || !pCtx) return;

    // Draw original scaled to canvas
    oCtx.clearRect(0, 0, canvasWidth, canvasHeight);
    oCtx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

    // Process mask
    const srcData = oCtx.getImageData(0, 0, canvasWidth, canvasHeight);
    const srcPix = srcData.data;

    // We generate both a preview visualization and the target mask data
    const previewData = pCtx.createImageData(canvasWidth, canvasHeight);
    const pPix = previewData.data;

    const totalPixels = canvasWidth * canvasHeight;

    for (let p = 0; p < totalPixels; p++) {
      const i = p * 4;
      const r = srcPix[i];
      const g = srcPix[i + 1];
      const b = srcPix[i + 2];
      const a = srcPix[i + 3];

      let isLand = false;

      if (useAlphaChannel && a < 250) {
        // Transparent PNG mode: non-transparent pixels are land
        isLand = a > 40;
      } else {
        // Luminance mode: 0.299R + 0.587G + 0.114B
        const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        isLand = invertMask ? lum < threshold : lum > threshold;
      }

      if (isLand) {
        // Land in preview: Parchment / Gold with green tint
        pPix[i] = 232;
        pPix[i + 1] = 216;
        pPix[i + 2] = 181;
        pPix[i + 3] = 255;
      } else {
        // Water in preview: Deep Ocean Blue
        pPix[i] = 12;
        pPix[i + 1] = 74;
        pPix[i + 2] = 110;
        pPix[i + 3] = 255;
      }
    }

    pCtx.putImageData(previewData, 0, 0);
  }, [canvasWidth, canvasHeight, threshold, invertMask, useAlphaChannel, smoothing]);

  // Load image when imageSrc changes
  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImageRef.current = img;
      // Auto-detect if transparent PNG
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = 64;
      tempCanvas.height = 64;
      const tCtx = tempCanvas.getContext('2d');
      if (tCtx) {
        tCtx.drawImage(img, 0, 0, 64, 64);
        const data = tCtx.getImageData(0, 0, 64, 64).data;
        let hasTrans = false;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 200) {
            hasTrans = true;
            break;
          }
        }
        if (hasTrans) {
          setUseAlphaChannel(true);
        }
      }
      updateExtractionPreview();
    };
    img.src = imageSrc;
  }, [imageSrc, updateExtractionPreview]);

  // Re-run preview on parameter change
  useEffect(() => {
    if (loadedImageRef.current) {
      updateExtractionPreview();
    }
  }, [updateExtractionPreview]);

  // Execute: Apply Extracted Mask
  const handleApplyMask = () => {
    const img = loadedImageRef.current;
    if (!img) return;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvasWidth;
    tempCanvas.height = canvasHeight;
    const tCtx = tempCanvas.getContext('2d');
    if (!tCtx) return;

    tCtx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
    const srcData = tCtx.getImageData(0, 0, canvasWidth, canvasHeight);
    const srcPix = srcData.data;

    // Generate real mask ImageData (white = land, 0 alpha = water)
    const maskData = tCtx.createImageData(canvasWidth, canvasHeight);
    const mPix = maskData.data;

    const totalPixels = canvasWidth * canvasHeight;
    for (let p = 0; p < totalPixels; p++) {
      const i = p * 4;
      const r = srcPix[i];
      const g = srcPix[i + 1];
      const b = srcPix[i + 2];
      const a = srcPix[i + 3];

      let isLand = false;
      if (useAlphaChannel && a < 250) {
        isLand = a > 40;
      } else {
        const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        isLand = invertMask ? lum < threshold : lum > threshold;
      }

      if (isLand) {
        mPix[i] = 255;
        mPix[i + 1] = 255;
        mPix[i + 2] = 255;
        mPix[i + 3] = 255;
      } else {
        mPix[i] = 0;
        mPix[i + 1] = 0;
        mPix[i + 2] = 0;
        mPix[i + 3] = 0;
      }
    }

    onApplyExtractedMask(maskData);
    onClose();
  };

  // Execute: Set Reference Map Blueprint
  const handleApplyReferenceMap = () => {
    if (!imageSrc) return;
    onSetReferenceMap({
      imageUrl: imageSrc,
      opacity: refOpacity,
      visible: true,
      blendMode: refBlendMode,
    });
    onClose();
  };

  // Execute: Keep a finished PNG/JPG as a separate editable-map underlay.
  const handleApplyFinishedMap = () => {
    if (!imageSrc) return;
    onSetImportedMapLayer({ imageUrl: imageSrc, opacity: 1, visible: true, blendMode: 'normal' });
    onClose();
  };

  const handleApplySampledTexture = () => {
    const image = loadedImageRef.current;
    if (!image) return;
    const sourceSize = Math.max(1, Math.min(image.naturalWidth, image.naturalHeight) * sampleCrop);
    const sourceX = (image.naturalWidth - sourceSize) * sampleOffsetX;
    const sourceY = (image.naturalHeight - sourceSize) * sampleOffsetY;
    const crop = document.createElement('canvas');
    crop.width = 256;
    crop.height = 256;
    const cropCtx = crop.getContext('2d');
    if (!cropCtx) return;
    cropCtx.imageSmoothingEnabled = true;
    cropCtx.imageSmoothingQuality = 'high';
    cropCtx.drawImage(image, sourceX, sourceY, sourceSize, sourceSize, 0, 0, 256, 256);
    onCreateSampledTexture(crop.toDataURL('image/png'), sampleTileScale, sampleTarget);
    onClose();
  };

  // Execute: Apply as Base Texture
  const handleApplyTexture = () => {
    if (!loadedImageRef.current) return;
    onApplyBaseTextureImage(loadedImageRef.current);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      id="map-import-modal-backdrop"
      className="cm-overlay"
    >
      <div
        id="map-import-modal"
        className="cm-modal modal-shell max-w-4xl"
      >
        {/* Header */}
        <div className="cm-modal-header">
          <div className="flex items-center gap-3">
            <div className="cm-modal-medallion">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="cm-modal-title">
                Import Map / Extract Terrain Outline
              </h2>
              <p className="cm-modal-subtitle">
                Upload sketches, coastlines, or existing maps to extract editable landmasses or trace blueprints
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

        {/* Mode Selector */}
        <div className="px-6 pt-3 border-b border-line flex gap-3 bg-card/60">
          <button
            onClick={() => setActiveMode('extract_outline')}
            className={`pb-2.5 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all ${
              activeMode === 'extract_outline'
                ? 'border-[#c97b5a] text-clay'
                : 'border-transparent text-ink-mute hover:text-ink'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>1. Extract Terrain Outline (Auto Landmass)</span>
          </button>
          <button
            onClick={() => setActiveMode('reference_trace')}
            className={`pb-2.5 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all ${
              activeMode === 'reference_trace'
                ? 'border-info text-info'
                : 'border-transparent text-ink-mute hover:text-ink'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>2. Draw Over as Reference Blueprint</span>
          </button>
          <button
            onClick={() => setActiveMode('finished_map')}
            className={`pb-2.5 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all ${
              activeMode === 'finished_map'
                ? 'border-[#8b5cf6] text-[#6d28d9]'
                : 'border-transparent text-ink-mute hover:text-ink'
            }`}
          >
            <FileUp className="w-4 h-4" />
            <span>3. Use Finished Map as Layer</span>
          </button>
          <button
            onClick={() => setActiveMode('sampled_brush')}
            className={`pb-2.5 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all ${
              activeMode === 'sampled_brush' ? 'border-[#f97316] text-[#c2410c]' : 'border-transparent text-ink-mute hover:text-ink'
            }`}
          >
            <Paintbrush className="w-4 h-4" />
            <span>5. Crop as Brush Texture</span>
          </button>
          <button
            onClick={() => setActiveMode('base_texture')}
            className={`pb-2.5 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all ${
              activeMode === 'base_texture'
                ? 'border-info text-[#059669]'
                : 'border-transparent text-ink-mute hover:text-ink'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>4. Paint as Base Texture</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Upload Dropzone */}
          {!imageSrc ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-line hover:border-[#c97b5a] bg-card rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-[#c97b5a]/5 group text-center"
            >
              <div className="w-14 h-14 rounded-full bg-[#86afa6]/15 text-info flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Upload className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-bold text-ink mb-1">
                Click or Drop Map Image Here (PNG, JPG, WebP)
              </h3>
              <p className="text-xs text-ink-mute max-w-md">
                Upload any hand-drawn map sketch, black-and-white continent outline, or fantasy map screenshot to convert into an editable realm
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Dual Canvas Live Preview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left: Source Image */}
                <div className="p-3 bg-card rounded-xl border border-line flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-bold text-ink-soft">
                    <span>Original Uploaded Image:</span>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="text-clay hover:underline text-[11px]"
                    >
                      Change Image
                    </button>
                  </div>
                  <div className="w-full h-52 bg-well/5 rounded-lg border border-black/10 flex items-center justify-center overflow-hidden">
                    <canvas
                      ref={originalCanvasRef}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                </div>

                {/* Right: Real-time Extracted Result Preview */}
                <div className="p-3 bg-card rounded-xl border border-line flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-bold text-ink-soft">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-clay" />
                      <span>Extracted Landmass Preview (Live):</span>
                    </span>
                    <span className="text-[10px] text-ink-mute cm-num">
                      Land: Gold | Water: Navy
                    </span>
                  </div>
                  <div className="w-full h-52 bg-well/5 rounded-lg border border-black/10 flex items-center justify-center overflow-hidden">
                    <canvas
                      ref={previewCanvasRef}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                </div>
              </div>

              {/* Extraction Parameters Toolbar */}
              {activeMode === 'extract_outline' && (
                <div className="p-4 bg-card rounded-xl border border-line space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                      <SlidersHorizontal className="w-4 h-4 text-clay" />
                      <span>Outline Extraction Sensitivity:</span>
                    </span>
                    <span className="text-xs cm-num font-bold text-ink-soft">
                      Threshold: {threshold} / 255
                    </span>
                  </div>

                  <input
                    type="range"
                    min="10"
                    max="245"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="w-full accent-[#c97b5a] cursor-pointer"
                  />

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-ink-soft">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={invertMask}
                        onChange={(e) => setInvertMask(e.target.checked)}
                        className="rounded accent-[#c97b5a]"
                      />
                      <span>Invert Land / Water detection</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useAlphaChannel}
                        onChange={(e) => setUseAlphaChannel(e.target.checked)}
                        className="rounded accent-[#c97b5a]"
                      />
                      <span>Use PNG Transparency / Alpha Channel</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Reference Blueprint Parameters Toolbar */}
              {activeMode === 'reference_trace' && (
                <div className="p-4 bg-card rounded-xl border border-line space-y-3">
                  <div className="text-xs font-bold text-ink">
                    Configure Trace Blueprint Overlay:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between cm-modal-subtitle mb-1">
                        <span>Blueprint Opacity:</span>
                        <span className="cm-num">{Math.round(refOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1"
                        step="0.05"
                        value={refOpacity}
                        onChange={(e) => setRefOpacity(Number(e.target.value))}
                        className="w-full accent-[#86afa6] cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="cm-modal-subtitle block mb-1">
                        Blend Mode:
                      </label>
                      <select
                        value={refBlendMode}
                        onChange={(e) =>
                          setRefBlendMode(e.target.value as ReferenceMapConfig['blendMode'])
                        }
                        className="w-full px-2.5 py-1 text-xs rounded border border-line bg-card focus:outline-none"
                      >
                        <option value="multiply">Multiply (Dark sketch on parchment)</option>
                        <option value="normal">Normal (Direct overlay)</option>
                        <option value="screen">Screen (Light linework)</option>
                        <option value="overlay">Overlay (Vibrant contrast)</option>
                      </select>
                    </div>
                  </div>
                  <p className="text-[11px] text-ink-mute">
                    This keeps your current map completely intact and overlays your sketch as a reference guide. You can trace coastlines, place mountains, and paint biomes right over it!
                  </p>
                </div>
              )}

              {/* Sampled Brush Texture Mode */}
              {activeMode === 'sampled_brush' && (
                <div className="p-4 bg-card rounded-xl border border-orange-200 space-y-3">
                  <div className="text-xs font-bold text-orange-900">Create a reusable brush texture</div>
                  <p className="text-[11px] text-ink-mute">A centered square crop is taken from the image, not the whole image. The crop becomes a tiled brush texture and leaves the original import workflow untouched.</p>
                  {imageSrc && <div className="h-32 rounded-lg border border-orange-200 overflow-hidden bg-well" style={{ backgroundImage: `url(${imageSrc})`, backgroundRepeat: 'no-repeat', backgroundSize: `${100 / sampleCrop}%`, backgroundPosition: `${sampleOffsetX * 100}% ${sampleOffsetY * 100}%` }} />}
                  <div>
                    <div className="flex justify-between cm-modal-subtitle mb-1"><span>Crop size</span><span>{Math.round(sampleCrop * 100)}%</span></div>
                    <input type="range" min="0.1" max="1" step="0.05" value={sampleCrop} onChange={(e) => setSampleCrop(Number(e.target.value))} className="w-full accent-orange-600" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-[10px] text-ink-mute">Horizontal position<input type="range" min="0" max="1" step="0.01" value={sampleOffsetX} onChange={(e) => setSampleOffsetX(Number(e.target.value))} className="w-full accent-orange-600" /></label>
                    <label className="text-[10px] text-ink-mute">Vertical position<input type="range" min="0" max="1" step="0.01" value={sampleOffsetY} onChange={(e) => setSampleOffsetY(Number(e.target.value))} className="w-full accent-orange-600" /></label>
                  </div>
                  <div>
                    <div className="flex justify-between cm-modal-subtitle mb-1"><span>Brush tile scale</span><span>{sampleTileScale}px</span></div>
                    <input type="range" min="24" max="256" step="8" value={sampleTileScale} onChange={(e) => setSampleTileScale(Number(e.target.value))} className="w-full accent-orange-600" />
                  </div>
                  <div className="flex gap-2"><button onClick={() => setSampleTarget('land')} className={`flex-1 rounded border px-2 py-1.5 text-[10px] font-semibold ${sampleTarget === 'land' ? 'bg-[var(--sage-wash)] border-sage text-emerald-900' : 'bg-card border-line'}`}>Land texture</button><button onClick={() => setSampleTarget('water')} className={`flex-1 rounded border px-2 py-1.5 text-[10px] font-semibold ${sampleTarget === 'water' ? 'bg-[var(--info-wash)] border-info text-info' : 'bg-card border-line'}`}>Water texture</button></div>
                </div>
              )}

              {/* Base Texture Mode */}
              {activeMode === 'base_texture' && (
                <div className="p-4 bg-card rounded-xl border border-line">
                  <p className="cm-modal-subtitle leading-relaxed">
                    This mode draws the uploaded image directly onto your map's active terrain texture layer, clipped inside your existing coastlines.
                  </p>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="cm-modal-footer">
          <button
            onClick={onClose}
            className="cm-btn cm-btn-quiet"
          >
            Cancel
          </button>

          {imageSrc && (
            <div>
              {activeMode === 'extract_outline' && (
                <button
                  onClick={handleApplyMask}
                  className="px-5 py-1.5 bg-[linear-gradient(180deg,var(--brass-btn-from),var(--brass-btn-to))] hover:brightness-105 text-[var(--text-on-accent)] font-bold rounded-lg text-xs transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Apply as Realm Landmass</span>
                </button>
              )}

              {activeMode === 'reference_trace' && (
                <button
                  onClick={handleApplyReferenceMap}
                  className="px-5 py-1.5 bg-[linear-gradient(90deg,var(--surface-2),var(--surface-1))] from-[#86afa6] to-[#8fd0c4] hover:from-[#0096c7] hover:to-[#05d5aa] text-ink font-bold rounded-lg text-xs transition-colors shadow-xs flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4" />
                  <span>Set as Trace Blueprint</span>
                </button>
              )}

              {activeMode === 'finished_map' && (
                <button
                  onClick={handleApplyFinishedMap}
                  className="px-5 py-1.5 bg-[linear-gradient(90deg,var(--plum-wash),var(--brass-wash))] text-ink font-bold rounded-lg text-xs transition-colors shadow-xs flex items-center gap-1.5"
                >
                  <FileUp className="w-4 h-4" />
                  <span>Use as Finished Map Layer</span>
                </button>
              )}

              {activeMode === 'sampled_brush' && (
                <button
                  onClick={handleApplySampledTexture}
                  className="px-5 py-1.5 bg-[linear-gradient(180deg,var(--terracotta-strong),var(--terracotta))] text-ink font-bold rounded-lg text-xs transition-colors shadow-xs flex items-center gap-1.5"
                >
                  <Paintbrush className="w-4 h-4" />
                  <span>Create Brush Texture</span>
                </button>
              )}

              {activeMode === 'base_texture' && (
                <button
                  onClick={handleApplyTexture}
                  className="px-5 py-1.5 bg-[var(--info-wash)] text-ink font-bold rounded-lg text-xs transition-colors shadow-xs flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Apply to Terrain Layer</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
