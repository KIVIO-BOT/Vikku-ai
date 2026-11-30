import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Code2,
  Columns2,
  Copy,
  Download,
  Eye,
  FileCode,
  Image as ImageIcon,
  Loader2,
  Monitor,
  RefreshCw,
  Send,
  Smartphone,
  Tablet,
} from 'lucide-react';
import type {
  GeneratedCodeBundle,
  NexoraProject,
  PreviewDevice,
  TargetFramework,
} from '../types/nexora';
import { downloadTextFile } from '../utils/imageHelpers';

interface CodeWorkspaceViewProps {
  project: NexoraProject;
  defaultWorkspaceMode: 'split' | 'preview' | 'code';
  defaultPreviewDevice: PreviewDevice;
  isGenerating: boolean;
  error: string | null;
  onGenerateCode: (framework: TargetFramework, refinementPrompt?: string) => void;
  onUpdateBundleFile: (
    framework: TargetFramework,
    filename: string,
    newCode: string
  ) => void;
  onGoToAnalyzer: () => void;
  onClearError: () => void;
}

const FRAMEWORKS: Array<{ id: TargetFramework; label: string }> = [
  { id: 'react', label: 'React' },
  { id: 'html', label: 'HTML, CSS & JS' },
  { id: 'tailwind', label: 'Tailwind CSS' },
];

export const CodeWorkspaceView: React.FC<CodeWorkspaceViewProps> = ({
  project,
  defaultWorkspaceMode,
  defaultPreviewDevice,
  isGenerating,
  error,
  onGenerateCode,
  onUpdateBundleFile,
  onGoToAnalyzer,
  onClearError,
}) => {
  const [framework, setFramework] = useState<TargetFramework>(project.activeFramework);
  const [viewMode, setViewMode] = useState<'split' | 'preview' | 'code'>(
    defaultWorkspaceMode
  );
  const [device, setDevice] = useState<PreviewDevice>(defaultPreviewDevice);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [showReference, setShowReference] = useState(true);
  const [refScreenIdx, setRefScreenIdx] = useState(0);
  const [refinementInput, setRefinementInput] = useState('');
  const [copiedFile, setCopiedFile] = useState(false);

  useEffect(() => {
    setFramework(project.activeFramework);
    setSelectedFileIndex(0);
  }, [project.id, project.activeFramework]);

  const activeBundle: GeneratedCodeBundle | undefined =
    project.generatedBundles[framework];
  const files = activeBundle?.files ?? [];
  const currentFile = files[selectedFileIndex] ?? files[0] ?? null;

  const handleFrameworkSelect = (nextFw: TargetFramework) => {
    setFramework(nextFw);
    setSelectedFileIndex(0);
    if (!project.generatedBundles[nextFw] && project.screenshots.length > 0 && !isGenerating) {
      onGenerateCode(nextFw);
    }
  };

  const handleCopyCode = async () => {
    if (!currentFile) return;
    try {
      await navigator.clipboard.writeText(currentFile.code);
      setCopiedFile(true);
      setTimeout(() => setCopiedFile(false), 1500);
    } catch {
      // Ignore
    }
  };

  const handleDownloadAll = () => {
    if (!activeBundle) return;
    if (activeBundle.files.length === 1) {
      downloadTextFile(activeBundle.files[0].filename, activeBundle.files[0].code);
      return;
    }
    // Download each generated file + previewHtml if helpful
    activeBundle.files.forEach((f, idx) => {
      setTimeout(() => {
        downloadTextFile(f.filename.replace(/\//g, '_'), f.code);
      }, idx * 180);
    });
  };

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = refinementInput.trim();
    if (!trimmed || isGenerating) return;
    onGenerateCode(framework, trimmed);
    setRefinementInput('');
  };

  if (project.screenshots.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="rounded-2xl p-10 bg-[#0E0F18] border border-white/[0.07] space-y-4">
          <Code2 className="w-8 h-8 text-violet-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-white">
            No screenshots attached to this project
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Upload at least one screenshot in the AI Design Analyzer first, then generate
            React, Tailwind CSS, or HTML/CSS/JS code here.
          </p>
          <button
            type="button"
            onClick={onGoToAnalyzer}
            className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
          >
            Go to Analyzer Studio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem-4rem)] lg:h-[calc(100vh-3.5rem)] overflow-hidden">
      {/* Workspace Toolbar */}
      <div className="px-4 sm:px-6 py-2.5 border-b border-white/[0.07] bg-[#0B0C13] flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Framework Selector */}
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-xl bg-[#07070B] border border-white/[0.08]">
            {FRAMEWORKS.map((fw) => (
              <button
                key={fw.id}
                type="button"
                onClick={() => handleFrameworkSelect(fw.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  framework === fw.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {fw.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowReference((prev) => !prev)}
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showReference
                ? 'bg-white/[0.07] border-white/[0.15] text-white'
                : 'bg-transparent border-white/[0.08] text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Reference
          </button>
        </div>

        {/* Center: View Mode & Device Switcher */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-[#07070B] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                viewMode === 'split'
                  ? 'bg-white/[0.1] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              Split
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                viewMode === 'preview'
                  ? 'bg-white/[0.1] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </button>
            <button
              type="button"
              onClick={() => setViewMode('code')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                viewMode === 'code'
                  ? 'bg-white/[0.1] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Code
            </button>
          </div>

          {viewMode !== 'code' && (
            <div className="hidden sm:flex items-center p-1 rounded-xl bg-[#07070B] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  device === 'desktop'
                    ? 'bg-blue-600/30 text-blue-300'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Desktop viewport"
                aria-label="Desktop viewport"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDevice('tablet')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  device === 'tablet'
                    ? 'bg-blue-600/30 text-blue-300'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Tablet viewport"
                aria-label="Tablet viewport"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDevice('mobile')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  device === 'mobile'
                    ? 'bg-blue-600/30 text-blue-300'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Mobile viewport"
                aria-label="Mobile viewport"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onGenerateCode(framework)}
            disabled={isGenerating}
            className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            Regenerate
          </button>

          {currentFile && (
            <>
              <button
                type="button"
                onClick={() => void handleCopyCode()}
                className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedFile ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadAll}
                className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
            </>
          )}
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="px-4 sm:px-6 py-2.5 bg-rose-950/50 border-b border-rose-500/30 flex items-center justify-between gap-3 text-xs text-rose-200 shrink-0">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onClearError}
            className="underline text-rose-300 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Workspace Panes */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Reference & Refinement Sidebar (Desktop) */}
        {showReference && (
          <aside className="hidden md:flex md:flex-col w-72 xl:w-80 shrink-0 border-r border-white/[0.07] bg-[#090A10] overflow-y-auto">
            <div className="p-4 border-b border-white/[0.06] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  Original Screenshot
                </span>
                {project.screenshots.length > 1 && (
                  <span className="text-slate-400 tabular-nums">
                    {refScreenIdx + 1} / {project.screenshots.length}
                  </span>
                )}
              </div>

              <div className="rounded-xl overflow-hidden bg-[#050609] border border-white/[0.06]">
                <img
                  src={project.screenshots[refScreenIdx]?.dataUrl}
                  alt="Reference screenshot"
                  className="w-full max-h-60 object-contain"
                />
              </div>

              {project.screenshots.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {project.screenshots.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setRefScreenIdx(idx)}
                      className={`w-11 h-8 rounded overflow-hidden border cursor-pointer shrink-0 ${
                        refScreenIdx === idx
                          ? 'border-violet-500'
                          : 'border-white/10 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={s.dataUrl}
                        alt={`Ref ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Iterative Code Refinement */}
            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-200">
                  Refine Generated UI
                </div>
                {activeBundle?.summary && (
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {activeBundle.summary}
                  </p>
                )}

                <div className="space-y-1.5 pt-2">
                  <div className="text-[11px] text-slate-500">Quick refinements</div>
                  {[
                    'Make all filter buttons and tabs interactive',
                    'Tighten spacing and sharpen card borders',
                    'Add responsive mobile drawer navigation',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setRefinementInput(prompt)}
                      className="w-full text-left px-2.5 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-[11px] text-slate-300 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleRefineSubmit} className="space-y-2.5 pt-3 border-t border-white/[0.06]">
                <label htmlFor="refine-ui-input" className="sr-only">
                  Refinement instruction
                </label>
                <textarea
                  id="refine-ui-input"
                  rows={3}
                  value={refinementInput}
                  onChange={(e) => setRefinementInput(e.target.value)}
                  placeholder="Describe layout, style, or component changes..."
                  className="w-full rounded-xl bg-[#0D0E17] border border-white/[0.08] focus:border-violet-500 focus:outline-none p-3 text-xs text-slate-100 placeholder:text-slate-600 resize-none"
                />
                <button
                  type="submit"
                  disabled={!refinementInput.trim() || isGenerating}
                  className="w-full py-2 px-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Updating Code...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Apply Refinement
                    </>
                  )}
                </button>
              </form>
            </div>
          </aside>
        )}

        {/* Center/Right Preview & Code Area */}
        {isGenerating && !activeBundle ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#07070B]">
            <Loader2 className="w-8 h-8 text-violet-400 animate-spin mb-4" />
            <h3 className="font-display text-base font-semibold text-white">
              Generating {FRAMEWORKS.find((f) => f.id === framework)?.label} interface...
            </h3>
            <p className="mt-1.5 text-xs text-slate-400 max-w-md">
              Constructing component hierarchy, responsive layout styles, and interactive
              preview from your screenshot analysis.
            </p>
          </div>
        ) : !activeBundle ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#07070B]">
            <Code2 className="w-8 h-8 text-blue-400 mb-3" />
            <h3 className="font-display text-base font-semibold text-white">
              Generate {FRAMEWORKS.find((f) => f.id === framework)?.label} Code
            </h3>
            <p className="mt-1.5 text-xs text-slate-400 max-w-md mb-5">
              Convert your uploaded screenshot into clean, editable frontend code with a
              live interactive preview.
            </p>
            <button
              type="button"
              onClick={() => onGenerateCode(framework)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-semibold cursor-pointer"
            >
              Generate Interface Now
            </button>
          </div>
        ) : (
          <div className="flex-1 min-w-0 flex overflow-hidden">
            {/* Live Preview Pane */}
            {viewMode !== 'code' && (
              <div
                className={`flex-1 min-w-0 bg-[#05060A] flex flex-col items-center justify-start p-4 overflow-auto relative ${
                  viewMode === 'split' ? 'border-r border-white/[0.07]' : ''
                }`}
              >
                {isGenerating && (
                  <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-xs flex items-center justify-center">
                    <div className="px-4 py-3 rounded-xl bg-[#0E0F18] border border-white/10 flex items-center gap-2.5 text-xs text-white">
                      <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                      Refining interface...
                    </div>
                  </div>
                )}

                <div
                  className="h-full min-h-[520px] rounded-xl overflow-hidden border border-white/[0.1] bg-[#0B0C14] shadow-2xl transition-all duration-200 flex flex-col"
                  style={{
                    width:
                      device === 'mobile'
                        ? '390px'
                        : device === 'tablet'
                        ? '768px'
                        : '100%',
                    maxWidth: '100%',
                  }}
                >
                  <div className="h-8 px-3 bg-[#11121D] border-b border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400 shrink-0">
                    <span className="truncate font-mono">
                      preview · {project.title.toLowerCase().replace(/\s+/g, '-')}
                    </span>
                    <span className="tabular-nums shrink-0">
                      {device === 'mobile'
                        ? '390px'
                        : device === 'tablet'
                        ? '768px'
                        : '100%'}
                    </span>
                  </div>
                  <iframe
                    title="NEXORA Live UI Preview"
                    sandbox="allow-scripts"
                    srcDoc={activeBundle.previewHtml}
                    className="w-full flex-1 bg-white"
                  />
                </div>
              </div>
            )}

            {/* Code Editor Pane */}
            {viewMode !== 'preview' && (
              <div className="flex-1 min-w-0 flex flex-col lg:flex-row bg-[#080910] overflow-hidden">
                {/* File Explorer */}
                <div className="lg:w-48 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.07] bg-[#0B0C13] p-2.5 flex lg:flex-col gap-1 overflow-x-auto">
                  <div className="hidden lg:block px-2 py-1 text-[11px] font-medium text-slate-500">
                    Files
                  </div>
                  {files.map((file, idx) => (
                    <button
                      key={file.filename}
                      type="button"
                      onClick={() => setSelectedFileIndex(idx)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 text-left ${
                        idx === selectedFileIndex
                          ? 'bg-violet-600/20 text-violet-200 border border-violet-500/30'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] border border-transparent'
                      }`}
                    >
                      <FileCode className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{file.filename}</span>
                    </button>
                  ))}
                </div>

                {/* Editable Code Surface */}
                <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
                  {currentFile && (
                    <>
                      <div className="px-4 py-2 border-b border-white/[0.06] bg-[#0C0D16] flex items-center justify-between text-xs text-slate-400 shrink-0">
                        <span className="font-mono text-slate-200 truncate">
                          {currentFile.filename}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {currentFile.code.split('\n').length} lines
                        </span>
                      </div>
                      <textarea
                        aria-label={`Code editor for ${currentFile.filename}`}
                        value={currentFile.code}
                        onChange={(e) =>
                          onUpdateBundleFile(
                            framework,
                            currentFile.filename,
                            e.target.value
                          )
                        }
                        spellCheck={false}
                        className="flex-1 w-full bg-[#080910] text-slate-200 font-mono text-xs leading-relaxed p-4 focus:outline-none resize-none overflow-auto"
                      />
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
