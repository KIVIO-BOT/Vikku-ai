import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  Layers,
  Loader2,
  ScanEye,
  Sparkles,
} from 'lucide-react';
import type {
  DesignAnalysis,
  NexoraProject,
  TargetFramework,
  UploadedScreenshot,
} from '../types/nexora';
import {
  SAMPLE_SCREENSHOT_PRESETS,
  type SampleScreenshotPreset,
} from '../constants/samples';
import { ScreenshotUploader } from './ScreenshotUploader';

interface AnalyzerViewProps {
  project: NexoraProject;
  isAnalyzing: boolean;
  isGenerating: boolean;
  error: string | null;
  onUpdateTitle: (title: string) => void;
  onUpdateScreenshots: (screenshots: UploadedScreenshot[]) => void;
  onUpdateInstructions: (instructions: string) => void;
  onAnalyze: () => void;
  onGenerateCode: (framework: TargetFramework) => void;
  onTrySample: (preset: SampleScreenshotPreset) => void;
  onClearError: () => void;
}

const FRAMEWORK_OPTIONS: Array<{ id: TargetFramework; label: string }> = [
  { id: 'react', label: 'React' },
  { id: 'html', label: 'HTML, CSS & JS' },
  { id: 'tailwind', label: 'Tailwind CSS' },
];

export const AnalyzerView: React.FC<AnalyzerViewProps> = ({
  project,
  isAnalyzing,
  isGenerating,
  error,
  onUpdateTitle,
  onUpdateScreenshots,
  onUpdateInstructions,
  onAnalyze,
  onGenerateCode,
  onTrySample,
  onClearError,
}) => {
  const [selectedFramework, setSelectedFramework] = useState<TargetFramework>(
    project.activeFramework
  );
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [uploaderError, setUploaderError] = useState<string | null>(null);

  const analysis: DesignAnalysis | null = project.analysis;
  const activeError = error || uploaderError;

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Project Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.07]">
        <div className="flex-1 min-w-0">
          <label htmlFor="project-title-input" className="sr-only">
            Project Name
          </label>
          <input
            id="project-title-input"
            type="text"
            value={project.title}
            onChange={(e) => onUpdateTitle(e.target.value)}
            placeholder="Untitled Interface"
            className="w-full max-w-lg bg-transparent font-display text-xl sm:text-2xl font-bold text-white focus:outline-none border-b border-transparent focus:border-violet-500 pb-0.5 truncate"
          />
          <div className="mt-1 text-xs text-slate-400 flex flex-wrap items-center gap-2 tabular-nums">
            <span>
              {project.screenshots.length}{' '}
              {project.screenshots.length === 1 ? 'screenshot' : 'screenshots'} attached
            </span>
            {analysis && (
              <>
                <span aria-hidden="true">·</span>
                <span>{analysis.detectedDomain}</span>
                <span aria-hidden="true">·</span>
                <span>{analysis.platformAndResponsiveness.detectedPlatform} layout</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setUploaderError(null);
              onClearError();
              onAnalyze();
            }}
            disabled={project.screenshots.length === 0 || isAnalyzing || isGenerating}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing UI...
              </>
            ) : (
              <>
                <ScanEye className="w-4 h-4" />
                {analysis ? 'Re-Analyze UI' : 'Analyze Screenshot'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {activeError && (
        <div className="rounded-xl p-4 bg-rose-950/40 border border-rose-500/30 flex items-start justify-between gap-3 text-sm text-rose-200">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{activeError}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setUploaderError(null);
              onClearError();
            }}
            className="text-xs text-rose-300 hover:text-white underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Screenshot Uploader & Quick Samples */}
        <div className="lg:col-span-5 space-y-5">
          <ScreenshotUploader
            screenshots={project.screenshots}
            instructions={project.instructions}
            onUpdateScreenshots={onUpdateScreenshots}
            onUpdateInstructions={onUpdateInstructions}
            onError={(msg) => setUploaderError(msg)}
          />

          {project.screenshots.length === 0 && (
            <div className="rounded-2xl p-4 bg-[#0E0F18] border border-white/[0.07] space-y-3">
              <div className="text-xs font-semibold text-slate-300">
                Or load a sample screenshot
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {SAMPLE_SCREENSHOT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onTrySample(preset)}
                    className="p-2.5 rounded-xl bg-[#131523] hover:bg-[#191C2E] border border-white/[0.06] text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-medium text-white truncate">
                      {preset.title}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {preset.platform} · {preset.category}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Structured AI Analysis & Code Recreation Panel */}
        <div className="lg:col-span-7 space-y-6">
          {/* Code Generation Action Bar */}
          {analysis && !isAnalyzing && (
            <div className="rounded-2xl p-5 bg-gradient-to-r from-violet-950/50 via-[#121324] to-blue-950/40 border border-violet-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-display text-sm font-semibold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-300" />
                  Recreate This Interface
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Choose a target stack to generate functional frontend code and a live
                  preview.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <div className="flex items-center p-1 rounded-xl bg-[#07080D] border border-white/[0.08]">
                  {FRAMEWORK_OPTIONS.map((fw) => (
                    <button
                      key={fw.id}
                      type="button"
                      onClick={() => setSelectedFramework(fw.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selectedFramework === fw.id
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
                  onClick={() => onGenerateCode(selectedFramework)}
                  disabled={isGenerating}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Code2 className="w-4 h-4" />
                      Generate Code
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Analysis States */}
          {isAnalyzing ? (
            <div className="rounded-2xl p-6 bg-[#0E0F18] border border-white/[0.07] space-y-5">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-violet-400 animate-spin" />
                <div>
                  <div className="font-display text-sm font-semibold text-white">
                    Inspecting interface structure...
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Extracting layout grid, navigation, color tokens, typography, and
                    visible components.
                  </div>
                </div>
              </div>
              <div className="space-y-3 pt-2">
                {[1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    className="h-16 rounded-xl bg-white/[0.03] animate-pulse"
                  />
                ))}
              </div>
            </div>
          ) : !analysis ? (
            <div className="rounded-2xl p-10 bg-[#0E0F18] border border-white/[0.07] text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-slate-400 mx-auto">
                <Layers className="w-5 h-5" />
              </div>
              <h2 className="font-display text-base font-semibold text-white">
                Ready for structural inspection
              </h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                Upload one or more UI screenshots on the left and click{' '}
                <strong className="text-slate-200">Analyze Screenshot</strong> to inspect
                layout grids, color palettes, typography, spacing, and components.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#0E0F18] border border-white/[0.07] divide-y divide-white/[0.06]">
              {/* Executive Overview */}
              <div className="p-6 space-y-2">
                <div className="text-xs font-medium text-violet-300">
                  Interface Summary
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {analysis.appSummary}
                </p>
              </div>

              {/* 01. Overall Layout & Structure */}
              <div className="p-6 space-y-3">
                <h3 className="font-display text-sm font-semibold text-white">
                  01. Overall Layout &amp; Structure
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {analysis.overallLayoutAndStructure.summary}
                </p>
                <div className="grid sm:grid-cols-3 gap-4 pt-2 text-xs">
                  <div>
                    <div className="text-slate-500">Grid System</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.overallLayoutAndStructure.gridSystem}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Viewport Structure</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.overallLayoutAndStructure.viewportType}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Visual Flow</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.overallLayoutAndStructure.visualFlow}
                    </div>
                  </div>
                </div>
              </div>

              {/* 02. Header & Navigation */}
              <div className="p-6 space-y-3">
                <h3 className="font-display text-sm font-semibold text-white">
                  02. Header &amp; Navigation
                </h3>
                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500">Navigation Pattern</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.headerAndNavigation.pattern}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Positioning &amp; Actions</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.headerAndNavigation.positioning} —{' '}
                      {analysis.headerAndNavigation.actions}
                    </div>
                  </div>
                </div>
                {analysis.headerAndNavigation.items.length > 0 && (
                  <div className="pt-1 text-xs text-slate-400">
                    <span className="text-slate-500 mr-2">Detected items:</span>
                    <span className="text-slate-200">
                      {analysis.headerAndNavigation.items.join(' · ')}
                    </span>
                  </div>
                )}
              </div>

              {/* 03. Buttons & Input Fields */}
              <div className="p-6 space-y-3">
                <h3 className="font-display text-sm font-semibold text-white">
                  03. Buttons &amp; Input Fields
                </h3>
                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500">Primary Actions</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.buttonsAndInputs.primaryActions}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Secondary Actions</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.buttonsAndInputs.secondaryActions}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Form Controls &amp; Filters</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.buttonsAndInputs.formControls}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Interaction States</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.buttonsAndInputs.interactionStates}
                    </div>
                  </div>
                </div>
              </div>

              {/* 04. Cards & Sections */}
              <div className="p-6 space-y-3">
                <h3 className="font-display text-sm font-semibold text-white">
                  04. Cards &amp; Sections
                </h3>
                <div className="grid sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500">Container Style</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.cardsAndSections.containerStyle}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Surface Elevation</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.cardsAndSections.elevation}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Content Grouping</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.cardsAndSections.contentGrouping}
                    </div>
                  </div>
                </div>
                {analysis.cardsAndSections.sectionOrder.length > 0 && (
                  <div className="pt-1 text-xs text-slate-400">
                    <span className="text-slate-500 mr-2">Section sequence:</span>
                    <span className="text-slate-200">
                      {analysis.cardsAndSections.sectionOrder.join(' → ')}
                    </span>
                  </div>
                )}
              </div>

              {/* 05. Colors & Background */}
              <div className="p-6 space-y-4">
                <h3 className="font-display text-sm font-semibold text-white">
                  05. Colors &amp; Background
                </h3>
                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500">Background System</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.colorsAndBackground.backgroundStyle}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Contrast &amp; Surface Notes</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.colorsAndBackground.contrastNotes}
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                  {analysis.colorsAndBackground.palette.map((swatch, i) => (
                    <button
                      key={`${swatch.hex}-${i}`}
                      type="button"
                      onClick={() => void copyHex(swatch.hex)}
                      className="p-2.5 rounded-xl bg-[#080910] border border-white/[0.07] hover:border-white/[0.18] flex items-center gap-3 text-left transition-colors cursor-pointer group"
                      title={`Copy ${swatch.hex}`}
                    >
                      <span
                        className="w-8 h-8 rounded-lg border border-white/15 shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-xs font-medium text-white">
                            {swatch.hex}
                          </span>
                          {copiedHex === swatch.hex ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-500 group-hover:text-slate-300 shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {swatch.role}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 06. Typography & Visual Hierarchy */}
              <div className="p-6 space-y-3">
                <h3 className="font-display text-sm font-semibold text-white">
                  06. Typography &amp; Visual Hierarchy
                </h3>
                <div className="grid sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500">Typeface Style</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.typographyAndHierarchy.fontStyle}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Heading Scale</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.typographyAndHierarchy.headingScale}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Body Scale</div>
                    <div className="text-slate-200 mt-1">
                      {analysis.typographyAndHierarchy.bodyScale}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {analysis.typographyAndHierarchy.hierarchyNotes}
                </p>
              </div>

              {/* 07. Spacing & Alignment + 08. Platform & Responsiveness */}
              <div className="p-6 grid sm:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <h3 className="font-display text-sm font-semibold text-white">
                    07. Spacing &amp; Alignment
                  </h3>
                  <div className="text-xs space-y-1.5 text-slate-300">
                    <div>
                      <span className="text-slate-500">Density: </span>
                      {analysis.spacingAndAlignment.density}
                    </div>
                    <div>
                      <span className="text-slate-500">Padding: </span>
                      {analysis.spacingAndAlignment.paddingSystem}
                    </div>
                    <div>
                      <span className="text-slate-500">Alignment: </span>
                      {analysis.spacingAndAlignment.alignmentRules}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-display text-sm font-semibold text-white">
                    08. Platform &amp; Responsiveness
                  </h3>
                  <div className="text-xs space-y-1.5 text-slate-300">
                    <div>
                      <span className="text-slate-500">Detected Target: </span>
                      <span className="text-blue-300 font-medium">
                        {analysis.platformAndResponsiveness.detectedPlatform}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Breakpoints: </span>
                      {analysis.platformAndResponsiveness.breakpointHints}
                    </div>
                    <div>
                      <span className="text-slate-500">Adaptations: </span>
                      {analysis.platformAndResponsiveness.responsiveAdaptations}
                    </div>
                  </div>
                </div>
              </div>

              {/* 09. Visible UI Components */}
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-white">
                    09. Visible UI Components
                  </h3>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {analysis.visibleUiComponents.length} detected
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-slate-500">
                        <th className="py-2 pr-3 font-medium">Component</th>
                        <th className="py-2 pr-3 font-medium">Category</th>
                        <th className="py-2 pr-3 font-medium">Placement</th>
                        <th className="py-2 font-medium">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {analysis.visibleUiComponents.map((comp, idx) => (
                        <tr key={`${comp.name}-${idx}`} className="hover:bg-white/[0.02]">
                          <td className="py-2.5 pr-3 font-medium text-white whitespace-nowrap">
                            {comp.name}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-400 whitespace-nowrap">
                            {comp.category}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-400 whitespace-nowrap">
                            {comp.placement}
                          </td>
                          <td className="py-2.5 text-slate-300">{comp.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
