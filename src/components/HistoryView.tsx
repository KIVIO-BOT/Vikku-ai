import React, { useMemo, useState } from 'react';
import {
  Code2,
  CopyPlus,
  Plus,
  ScanEye,
  Search,
  Trash2,
} from 'lucide-react';
import type { NexoraProject, TargetFramework } from '../types/nexora';
import { formatRelativeTime } from '../utils/storage';

interface HistoryViewProps {
  projects: NexoraProject[];
  activeProjectId: string | null;
  onOpenProject: (projectId: string, view: 'analyzer' | 'workspace') => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onNewProject: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  projects,
  activeProjectId,
  onOpenProject,
  onDuplicateProject,
  onDeleteProject,
  onNewProject,
}) => {
  const [search, setSearch] = useState('');
  const [filterFramework, setFilterFramework] = useState<'all' | TargetFramework>('all');

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (filterFramework !== 'all' && p.activeFramework !== filterFramework) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.instructions.toLowerCase().includes(q) ||
        (p.analysis?.detectedDomain.toLowerCase().includes(q) ?? false)
      );
    });
  }, [projects, search, filterFramework]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            Project History
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Search, resume, duplicate, or manage your reverse-engineered UI projects.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewProject}
          className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by project name, domain, or notes..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0E0F18] border border-white/[0.08] focus:border-violet-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
          />
        </div>

        <div className="flex items-center p-1 rounded-xl bg-[#0E0F18] border border-white/[0.08] self-start sm:self-auto overflow-x-auto max-w-full">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'react', label: 'React' },
              { id: 'html', label: 'HTML/CSS/JS' },
              { id: 'tailwind', label: 'Tailwind CSS' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterFramework(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filterFramework === tab.id
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Project List */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl p-12 bg-[#0E0F18] border border-white/[0.07] text-center space-y-3">
          <p className="text-sm font-medium text-slate-200">
            {projects.length === 0
              ? 'No projects in your history yet'
              : 'No projects match your current filter'}
          </p>
          <p className="text-xs text-slate-400">
            {projects.length === 0
              ? 'Create a new project and upload a screenshot to get started.'
              : 'Try clearing the search query or switching the framework filter.'}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0E0F18] border border-white/[0.07] divide-y divide-white/[0.06] overflow-hidden">
          {filteredProjects.map((project) => {
            const thumb = project.screenshots[0]?.dataUrl;
            const hasCode = Object.keys(project.generatedBundles).length > 0;
            const isCurrent = project.id === activeProjectId;
            const frameworkName =
              project.activeFramework === 'react'
                ? 'React'
                : project.activeFramework === 'tailwind'
                ? 'Tailwind CSS'
                : 'HTML, CSS & JS';

            return (
              <div
                key={project.id}
                className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                  isCurrent ? 'bg-violet-950/15' : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 h-14 rounded-xl bg-[#07080D] border border-white/[0.08] overflow-hidden shrink-0">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={project.title}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-600">
                        Empty
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-sm sm:text-base font-semibold text-white truncate">
                        {project.title}
                      </h3>
                      {isCurrent && (
                        <span className="text-[11px] font-medium text-violet-300 shrink-0">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-slate-400 flex flex-wrap items-center gap-1.5 tabular-nums">
                      <span>
                        {project.screenshots.length}{' '}
                        {project.screenshots.length === 1 ? 'screen' : 'screens'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{frameworkName}</span>
                      {project.analysis && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{project.analysis.detectedDomain}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>Updated {formatRelativeTime(project.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id, 'analyzer')}
                    className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ScanEye className="w-3.5 h-3.5 text-violet-300" />
                    Analyzer
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id, 'workspace')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      hasCode
                        ? 'bg-violet-600/20 hover:bg-violet-600/35 border border-violet-500/30 text-violet-200'
                        : 'bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5 text-blue-300" />
                    Code Workspace
                  </button>

                  <button
                    type="button"
                    onClick={() => onDuplicateProject(project.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                    title="Duplicate project"
                    aria-label={`Duplicate ${project.title}`}
                  >
                    <CopyPlus className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteProject(project.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Delete project"
                    aria-label={`Delete ${project.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
