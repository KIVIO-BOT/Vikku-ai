import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Code2,
  Layers,
  ScanEye,
  MonitorSmartphone,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  HERO_BLUEPRINT_IMAGE,
  SAMPLE_SCREENSHOT_PRESETS,
  type SampleScreenshotPreset,
} from '../constants/samples';

interface LandingScreenProps {
  onEnterDashboard: () => void;
  onStartNewProject: () => void;
  onTrySample: (preset: SampleScreenshotPreset) => void;
  hasProjects: boolean;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({
  onEnterDashboard,
  onStartNewProject,
  onTrySample,
  hasProjects,
}) => {
  return (
    <div className="min-h-screen bg-[#07070B] text-[#F1F2F6] relative overflow-x-hidden">
      {/* Subtle architectural radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[960px] h-[520px] rounded-full bg-violet-700/12 blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[560px] h-[480px] rounded-full bg-blue-600/10 blur-[140px]" />
      </div>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="relative z-20 max-w-7xl mx-auto px-6 py-5 flex items-center justify-between gap-8 border-b border-white/[0.06]">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
        >
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-sm">
            <Layers className="w-4 h-4 text-white" />
          </span>
          NEXORA AI
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <a
            href="#capabilities"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Capabilities
          </a>
          <a
            href="#workflow"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Workflow
          </a>
          <a
            href="#examples"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Examples
          </a>
          <button
            type="button"
            onClick={onEnterDashboard}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dashboard
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onEnterDashboard}
            className="px-4 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            {hasProjects ? 'Open Studio' : 'Launch Studio'}
          </button>
        </div>
      </header>

      <main id="top" className="relative z-10">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-sm font-medium text-violet-300 tracking-wide">
                Visual Interface Reverse Engineering
              </p>

              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.65rem)',
                  textWrap: 'balance',
                }}
              >
                Turn any app screenshot into structured UI code.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Upload screenshots of mobile apps, web dashboards, or product concepts.
                NEXORA AI inspects the layout grid, color tokens, typography, and
                components, then generates clean React, Tailwind CSS, or HTML/CSS/JS
                with a live interactive preview.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onStartNewProject}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-sm transition-all cursor-pointer shadow-lg shadow-violet-950/50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <Upload className="w-4 h-4" />
                  Upload Screenshot
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onEnterDashboard}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] text-slate-200 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Explore Dashboard
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                <span>PNG, JPG &amp; WEBP support</span>
                <span aria-hidden="true">·</span>
                <span>Multi-screen context</span>
                <span aria-hidden="true">·</span>
                <span>React, Tailwind CSS &amp; Vanilla JS output</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-2xl overflow-hidden border border-white/[0.09] bg-[#0D0E17] shadow-2xl shadow-black/60">
                <div className="aspect-video w-full relative bg-[#0B0C14]">
                  <img
                    src={HERO_BLUEPRINT_IMAGE}
                    alt="NEXORA AI architectural display showing interface layout decomposition"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070B]/70 via-transparent to-transparent" />
                </div>
                <div className="px-5 py-3.5 border-t border-white/[0.07] bg-[#0B0C14]/95 flex items-center justify-between gap-4 text-xs text-slate-300">
                  <span className="truncate font-medium text-slate-200">
                    Layout Grid · Design Tokens · Component Tree
                  </span>
                  <span className="text-blue-400 font-mono whitespace-nowrap shrink-0">
                    React / HTML / Tailwind
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Workflow Section */}
        <section
          id="workflow"
          className="max-w-7xl mx-auto px-6 py-16 border-t border-white/[0.06]"
        >
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Built for rapid UI reconstruction
            </h2>
            <p className="mt-3 text-slate-400 text-base">
              Move from static visual inspiration to editable, responsive frontend code in
              three focused stages.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35 }}
              className="rounded-2xl p-6 bg-[#0E0F18] border border-white/[0.07]"
            >
              <div className="w-10 h-10 rounded-xl bg-violet-600/15 border border-violet-500/25 flex items-center justify-center text-violet-300 mb-5">
                <Upload className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white">
                01. Capture &amp; Upload
              </h3>
              <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                Drag and drop single or multiple PNG, JPG, and WEBP screenshots of the
                same product. Add custom layout notes or brand adaptations before
                analysis.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="rounded-2xl p-6 bg-[#0E0F18] border border-white/[0.07]"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center text-blue-300 mb-5">
                <ScanEye className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white">
                02. Structural Analysis
              </h3>
              <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                AI Vision extracts navigation patterns, card geometry, color hex palettes,
                typographic hierarchy, spacing rhythm, and visible interactive components.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: 0.16 }}
              className="rounded-2xl p-6 bg-[#0E0F18] border border-white/[0.07]"
            >
              <div className="w-10 h-10 rounded-xl bg-violet-600/15 border border-blue-500/25 flex items-center justify-center text-violet-200 mb-5">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white">
                03. Code &amp; Live Preview
              </h3>
              <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                Generate clean React, HTML/CSS/JS, or Tailwind CSS code. Test desktop,
                tablet, and mobile breakpoints live and refine sections iteratively.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Capabilities Bento Section */}
        <section
          id="capabilities"
          className="max-w-7xl mx-auto px-6 py-16 border-t border-white/[0.06]"
        >
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl p-7 bg-[#0E0F18] border border-white/[0.07] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-sm font-medium text-blue-400 mb-3">
                  <Sparkles className="w-4 h-4" />
                  <span>9-Dimension UI Inspection</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                  Every visual layer documented before a line of code is written.
                </h2>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed max-w-2xl">
                  Rather than guessing blindly, NEXORA AI produces an architectural
                  blueprint covering grid columns, header navigation, input states,
                  surface elevation, color tokens, typography scale, spacing density, and
                  component inventory.
                </p>
              </div>

              <div className="mt-8 grid sm:grid-cols-3 gap-4 pt-6 border-t border-white/[0.06] text-sm">
                <div>
                  <div className="font-medium text-white">Palette Extraction</div>
                  <div className="text-xs text-slate-400 mt-1">
                    Copy-ready hex codes &amp; roles
                  </div>
                </div>
                <div>
                  <div className="font-medium text-white">Multi-Screen Context</div>
                  <div className="text-xs text-slate-400 mt-1">
                    Up to 6 views per project
                  </div>
                </div>
                <div>
                  <div className="font-medium text-white">Iterative Refinement</div>
                  <div className="text-xs text-slate-400 mt-1">
                    Direct prompt-to-code edits
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl p-7 bg-[#0E0F18] border border-white/[0.07] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-sm font-medium text-violet-300 mb-3">
                  <MonitorSmartphone className="w-4 h-4" />
                  <span>Responsive Workspace</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                  Inspect side-by-side across viewports.
                </h2>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                  Compare the original screenshot beside your live rendered UI in desktop,
                  tablet, and mobile frames, edit generated files directly, and export
                  your code cleanly.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-white/[0.06] flex items-center justify-between gap-4">
                <div className="text-xs text-slate-400">
                  React · HTML/CSS/JS · Tailwind CSS
                </div>
                <button
                  type="button"
                  onClick={onStartNewProject}
                  className="text-sm font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Start a project
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Sample Showcase */}
        <section
          id="examples"
          className="max-w-7xl mx-auto px-6 py-16 border-t border-white/[0.06]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Try with sample interfaces
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Launch either example directly in the AI Design Analyzer to test live
                reverse engineering.
              </p>
            </div>
            <button
              type="button"
              onClick={onEnterDashboard}
              className="text-sm font-medium text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              Open full workspace
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {SAMPLE_SCREENSHOT_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="rounded-2xl overflow-hidden bg-[#0E0F18] border border-white/[0.07] flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#090A11] relative overflow-hidden border-b border-white/[0.06]">
                  <img
                    src={preset.imageUrl}
                    alt={preset.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0F18] via-transparent to-transparent opacity-60" />
                </div>
                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">
                      {preset.category} <span aria-hidden="true">·</span> {preset.platform} Layout
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {preset.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTrySample(preset)}
                    className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-violet-600 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-2"
                  >
                    Analyze This UI
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] mt-10">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-slate-300 font-medium">
            <Layers className="w-4 h-4 text-violet-400" />
            <span>NEXORA AI</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#workflow" className="hover:text-white transition-colors">
              Workflow
            </a>
            <a href="#capabilities" className="hover:text-white transition-colors">
              Capabilities
            </a>
            <button
              type="button"
              onClick={onEnterDashboard}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Workspace
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
