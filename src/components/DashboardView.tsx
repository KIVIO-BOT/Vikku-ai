import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Code2,
  FolderKanban,
  ImagePlus,
  Plus,
  ScanEye,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AppView, NexoraProject, UserSettings } from '../types/nexora';
import {
  SAMPLE_SCREENSHOT_PRESETS,
  type SampleScreenshotPreset,
} from '../constants/samples';
import { formatRelativeTime } from '../utils/storage';

interface DashboardViewProps {
  projects: NexoraProject[];
  settings: UserSettings;
  onNewProject: () => void;
  onFilesDropped: (files: FileList | File[]) => void;
  onTrySample: (preset: SampleScreenshotPreset) => void;
  onOpenProject: (projectId: string, targetView?: 'analyzer' | 'workspace') => void;
  onDeleteProject: (projectId: string) => void;
  onNavigate: (view: AppView) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  settings,
  onNewProject,
  onFilesDropped,
  onTrySample,
  onOpenProject,
  onDeleteProject,
  onNavigate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesDropped(e.dataTransfer.files);
    }
  };

  const recentProjects = projects.slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Top Welcome & Quick Actions */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6"
      >
        <div>
          <p className="text-xs font-medium text-violet-300 mb-1.5">
            Welcome back, {settings.displayName}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Reverse-engineer interfaces into production code
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Drop screenshots of mobile apps, SaaS dashboards, or web pages to inspect
            their layout anatomy and generate React, Tailwind CSS, or HTML/CSS/JS.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4 text-blue-400" />
            Upload Screenshot
          </button>
          <button
            type="button"
            onClick={onNewProject}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-violet-950/40 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>
      </motion.section>

      {/* Drag & Drop Quick Start + Sample Presets */}
      <section className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`lg:col-span-7 rounded-2xl p-8 border border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center min-h-[240px] ${
            isDragging
              ? 'border-blue-400 bg-blue-500/10'
              : 'border-white/[0.14] bg-[#0E0F18] hover:border-violet-500/50 hover:bg-[#111320]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onFilesDropped(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <div className="w-12 h-12 rounded-2xl bg-violet-600/15 border border-violet-500/25 flex items-center justify-center text-violet-300 mb-4">
            <ImagePlus className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-semibold text-white">
            Drop app or website screenshots here
          </h2>
          <p className="mt-1.5 text-sm text-slate-400 max-w-md">
            Supports PNG, JPG, and WEBP. Upload a single screen or multiple views of the
            same application to start a new project.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-blue-400">
            Browse local files
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>

        {/* Sample Interfaces */}
        <div className="lg:col-span-5 rounded-2xl p-6 bg-[#0E0F18] border border-white/[0.07] flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Quick Sample Interfaces
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Test the AI Design Analyzer immediately with curated reference screens.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {SAMPLE_SCREENSHOT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onTrySample(preset)}
                className="w-full p-3 rounded-xl bg-[#131523] hover:bg-[#181A2C] border border-white/[0.06] hover:border-violet-500/35 transition-all flex items-center gap-3.5 text-left cursor-pointer group"
              >
                <img
                  src={preset.imageUrl}
                  alt={preset.title}
                  referrerPolicy="no-referrer"
                  className="w-16 h-12 rounded-lg object-cover object-top shrink-0 bg-[#090A10]"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-white truncate">
                    {preset.title}
                  </div>
                  <div className="text-xs text-slate-400 truncate mt-0.5">
                    {preset.category} <span aria-hidden="true">·</span> {preset.platform}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-violet-300 transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Core Workspace Tools */}
      <section>
        <h2 className="font-display text-base font-semibold text-white mb-4">
          Studio Modules
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className="p-5 rounded-2xl bg-[#0E0F18] hover:bg-[#131522] border border-white/[0.07] hover:border-violet-500/30 text-left transition-all cursor-pointer"
          >
            <ScanEye className="w-5 h-5 text-violet-400 mb-3" />
            <div className="font-display text-sm font-semibold text-white">
              AI Design Analyzer
            </div>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Deconstruct layout grids, hex palettes, typography, and components.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="p-5 rounded-2xl bg-[#0E0F18] hover:bg-[#131522] border border-white/[0.07] hover:border-blue-500/30 text-left transition-all cursor-pointer"
          >
            <Code2 className="w-5 h-5 text-blue-400 mb-3" />
            <div className="font-display text-sm font-semibold text-white">
              UI Code Generator
            </div>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Generate React, HTML/CSS/JS, or Tailwind CSS with live preview.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="p-5 rounded-2xl bg-[#0E0F18] hover:bg-[#131522] border border-white/[0.07] hover:border-violet-500/30 text-left transition-all cursor-pointer"
          >
            <FolderKanban className="w-5 h-5 text-violet-300 mb-3" />
            <div className="font-display text-sm font-semibold text-white">
              Project History
            </div>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Browse, search, and resume past reverse-engineered interfaces.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="p-5 rounded-2xl bg-[#0E0F18] hover:bg-[#131522] border border-white/[0.07] hover:border-blue-500/30 text-left transition-all cursor-pointer"
          >
            <Settings className="w-5 h-5 text-slate-300 mb-3" />
            <div className="font-display text-sm font-semibold text-white">
              User Settings
            </div>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Configure default framework, preview viewport, and backups.
            </p>
          </button>
        </div>
      </section>

      {/* Recent Projects */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-base font-semibold text-white">
            Recent Projects
          </h2>
          {projects.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 cursor-pointer"
            >
              View all ({projects.length})
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {recentProjects.length === 0 ? (
          <div className="rounded-2xl p-10 bg-[#0E0F18] border border-white/[0.07] text-center">
            <p className="text-sm font-medium text-slate-200">
              No saved projects yet
            </p>
            <p className="mt-1 text-xs text-slate-400 max-w-md mx-auto">
              Upload your first UI screenshot or try one of the sample interfaces above to
              create your first reverse-engineering project.
            </p>
            <button
              type="button"
              onClick={onNewProject}
              className="mt-5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Create First Project
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentProjects.map((project) => {
              const thumb = project.screenshots[0]?.dataUrl;
              const hasCode = Object.keys(project.generatedBundles).length > 0;
              const frameworkLabel =
                project.activeFramework === 'react'
                  ? 'React'
                  : project.activeFramework === 'tailwind'
                  ? 'Tailwind CSS'
                  : 'HTML/CSS/JS';

              return (
                <div
                  key={project.id}
                  className="rounded-2xl overflow-hidden bg-[#0E0F18] border border-white/[0.07] hover:border-white/[0.15] transition-colors flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onOpenProject(project.id, hasCode ? 'workspace' : 'analyzer')
                    }
                    className="aspect-[16/10] bg-[#090A10] relative overflow-hidden border-b border-white/[0.06] cursor-pointer text-left w-full"
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={project.title}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">
                        No screenshots uploaded
                      </div>
                    )}
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5 tabular-nums">
                        <span>
                          {project.screenshots.length}{' '}
                          {project.screenshots.length === 1 ? 'screen' : 'screens'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{frameworkLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTime(project.updatedAt)}</span>
                      </div>
                      <h3 className="mt-1 font-display text-sm font-semibold text-white truncate">
                        {project.title}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.06]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenProject(project.id, 'analyzer')}
                          className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                        >
                          Analyze
                        </button>
                        {hasCode && (
                          <button
                            type="button"
                            onClick={() => onOpenProject(project.id, 'workspace')}
                            className="px-3 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/35 text-xs font-medium text-violet-200 transition-colors cursor-pointer"
                          >
                            Code
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        aria-label={`Delete ${project.title}`}
                        title="Delete project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
