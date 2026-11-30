import React, { useEffect, useRef, useState } from 'react';
import {
  ImagePlus,
  Maximize2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { UploadedScreenshot } from '../types/nexora';
import {
  fileToUploadedScreenshot,
  formatBytes,
} from '../utils/imageHelpers';

interface ScreenshotUploaderProps {
  screenshots: UploadedScreenshot[];
  instructions: string;
  onUpdateScreenshots: (next: UploadedScreenshot[]) => void;
  onUpdateInstructions: (next: string) => void;
  onError: (message: string) => void;
}

const DIRECTIVE_PRESETS = [
  'Preserve dark surface hierarchy and subtle hairline borders',
  'Make sidebar navigation collapsible on desktop and compact on mobile',
  'Ensure interactive tabs, search filtering, and hover states work',
  'Use clean geometric sans typography with tabular numerals for metrics',
];

export const ScreenshotUploader: React.FC<ScreenshotUploaderProps> = ({
  screenshots,
  instructions,
  onUpdateScreenshots,
  onUpdateInstructions,
  onError,
}) => {
  const addInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeScreenshot =
    screenshots.find((s) => s.id === selectedId) ?? screenshots[0] ?? null;

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const remainingSlots = 6 - screenshots.length;
    if (remainingSlots <= 0) {
      onError('You can attach up to 6 screenshots per project.');
      return;
    }

    setIsProcessing(true);
    try {
      const slice = files.slice(0, remainingSlots);
      const processed = await Promise.all(slice.map(fileToUploadedScreenshot));
      const updated = [...screenshots, ...processed];
      onUpdateScreenshots(updated);
      if (processed[0]) {
        setSelectedId(processed[0].id);
      }
      if (files.length > remainingSlots) {
        onError(`Added ${remainingSlots} image(s). Maximum of 6 screenshots per project.`);
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReplaceFile = async (file: File) => {
    if (!replacingId) return;
    setIsProcessing(true);
    try {
      const replacement = await fileToUploadedScreenshot(file);
      const updated = screenshots.map((s) => (s.id === replacingId ? replacement : s));
      onUpdateScreenshots(updated);
      setSelectedId(replacement.id);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to replace image.');
    } finally {
      setIsProcessing(false);
      setReplacingId(null);
    }
  };

  const handleRemove = (id: string) => {
    const updated = screenshots.filter((s) => s.id !== id);
    onUpdateScreenshots(updated);
    if (selectedId === id) {
      setSelectedId(updated[0]?.id ?? null);
    }
  };

  // Support Ctrl+V / Cmd+V clipboard screenshot paste
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) imageFiles.push(f);
        }
      }
      if (imageFiles.length > 0) {
        void handleFiles(imageFiles);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  const appendDirective = (directive: string) => {
    const trimmed = instructions.trim();
    if (trimmed.includes(directive)) return;
    onUpdateInstructions(trimmed ? `${trimmed}\n- ${directive}` : `- ${directive}`);
  };

  return (
    <div className="space-y-5">
      {/* Hidden file inputs */}
      <input
        ref={addInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            void handleFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleReplaceFile(file);
          }
          e.target.value = '';
        }}
      />

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.length) {
            void handleFiles(e.dataTransfer.files);
          }
        }}
        className={`rounded-2xl border transition-all ${
          isDragging
            ? 'border-blue-400 bg-blue-500/10'
            : 'border-white/[0.08] bg-[#0E0F18]'
        }`}
      >
        {activeScreenshot ? (
          <div className="p-4 space-y-4">
            {/* Active Screenshot Preview Stage */}
            <div className="relative rounded-xl overflow-hidden bg-[#07080D] border border-white/[0.06] flex items-center justify-center min-h-[260px] max-h-[380px]">
              <img
                src={activeScreenshot.dataUrl}
                alt={activeScreenshot.name}
                className="max-h-[360px] w-auto object-contain"
              />

              <div className="absolute top-3 right-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="p-2 rounded-lg bg-black/70 hover:bg-black/90 border border-white/10 text-slate-200 transition-colors cursor-pointer"
                  title="Inspect full size"
                  aria-label="Inspect full size"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplacingId(activeScreenshot.id);
                    replaceInputRef.current?.click();
                  }}
                  className="px-2.5 py-2 rounded-lg bg-black/70 hover:bg-black/90 border border-white/10 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Replace screenshot"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(activeScreenshot.id)}
                  className="p-2 rounded-lg bg-black/70 hover:bg-rose-950/90 border border-white/10 text-slate-200 hover:text-rose-300 transition-colors cursor-pointer"
                  title="Remove screenshot"
                  aria-label="Remove screenshot"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span className="truncate font-medium text-slate-200">
                {activeScreenshot.name}
              </span>
              <span className="tabular-nums">
                {activeScreenshot.width} × {activeScreenshot.height}px{' '}
                <span aria-hidden="true">·</span> {formatBytes(activeScreenshot.sizeBytes)}
              </span>
            </div>

            {/* Multi-screen thumbnail strip */}
            <div className="pt-3 border-t border-white/[0.06] flex items-center gap-3 overflow-x-auto pb-1">
              {screenshots.map((shot, idx) => {
                const isSelected = shot.id === activeScreenshot.id;
                return (
                  <div key={shot.id} className="relative group shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedId(shot.id)}
                      className={`w-20 h-14 rounded-lg overflow-hidden border transition-all cursor-pointer block ${
                        isSelected
                          ? 'border-violet-500 ring-2 ring-violet-500/30'
                          : 'border-white/[0.08] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={shot.dataUrl}
                        alt={`Screen ${idx + 1}`}
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(shot.id)}
                      className="opacity-0 group-hover:opacity-100 absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-900 border border-white/20 flex items-center justify-center text-slate-300 hover:text-rose-400 transition-opacity cursor-pointer"
                      aria-label={`Remove screen ${idx + 1}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              {screenshots.length < 6 && (
                <button
                  type="button"
                  onClick={() => addInputRef.current?.click()}
                  disabled={isProcessing}
                  className="w-20 h-14 rounded-lg border border-dashed border-white/[0.15] hover:border-violet-400/60 bg-white/[0.02] hover:bg-white/[0.05] flex flex-col items-center justify-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 transition-colors shrink-0 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Add ({screenshots.length}/6)</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => addInputRef.current?.click()}
            disabled={isProcessing}
            className="w-full p-10 flex flex-col items-center justify-center text-center cursor-pointer min-h-[260px]"
          >
            <div className="w-12 h-12 rounded-2xl bg-violet-600/15 border border-violet-500/25 flex items-center justify-center text-violet-300 mb-4">
              <Upload className="w-5 h-5" />
            </div>
            <div className="font-display text-base font-semibold text-white">
              {isProcessing ? 'Processing image...' : 'Upload or drag screenshots'}
            </div>
            <p className="mt-1.5 text-xs text-slate-400 max-w-sm leading-relaxed">
              Supports PNG, JPG, and WEBP. Paste directly with Ctrl+V / Cmd+V or upload
              up to 6 screens of the same app.
            </p>
          </button>
        )}
      </div>

      {/* Additional Design Instructions */}
      <div className="rounded-2xl p-4 bg-[#0E0F18] border border-white/[0.07] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="nexora-design-instructions"
            className="text-xs font-semibold text-slate-200"
          >
            Additional Design Instructions (Optional)
          </label>
          <span className="text-[11px] text-slate-500">
            Guides layout &amp; code output
          </span>
        </div>

        <textarea
          id="nexora-design-instructions"
          rows={3}
          value={instructions}
          onChange={(e) => onUpdateInstructions(e.target.value)}
          placeholder="Example: Keep the left sidebar navigation and metric cards, adapt copy for a cloud DevOps platform, and make all filter tabs interactive..."
          className="w-full rounded-xl bg-[#080910] border border-white/[0.08] focus:border-violet-500 focus:outline-none px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 resize-y"
        />

        <div className="flex flex-wrap gap-2">
          {DIRECTIVE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => appendDirective(preset)}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-[11px] text-slate-300 transition-colors cursor-pointer text-left"
            >
              + {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && activeScreenshot && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-5xl max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-10 right-0 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activeScreenshot.dataUrl}
              alt={activeScreenshot.name}
              className="max-h-[85vh] w-auto rounded-xl border border-white/15 shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
