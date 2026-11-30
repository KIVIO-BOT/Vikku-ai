import React from 'react';
import {
  Code2,
  FolderKanban,
  Home,
  Layers,
  LayoutDashboard,
  Plus,
  ScanEye,
  Settings,
  Upload,
} from 'lucide-react';
import type { AppView, NexoraProject, UserSettings } from '../types/nexora';
import { formatRelativeTime } from '../utils/storage';

interface AppShellProps {
  activeView: Exclude<AppView, 'landing'>;
  onNavigate: (view: AppView) => void;
  onNewProject: () => void;
  onQuickUpload: () => void;
  projects: NexoraProject[];
  activeProject: NexoraProject | null;
  onSelectProject: (projectId: string) => void;
  settings: UserSettings;
  children: React.ReactNode;
}

const VIEW_LABELS: Record<Exclude<AppView, 'landing'>, string> = {
  dashboard: 'Dashboard',
  analyzer: 'AI Design Analyzer',
  workspace: 'UI Code Workspace',
  history: 'Project History',
  settings: 'User Settings',
};

export const AppShell: React.FC<AppShellProps> = ({
  activeView,
  onNavigate,
  onNewProject,
  onQuickUpload,
  projects,
  activeProject,
  onSelectProject,
  settings,
  children,
}) => {
  const navItems: Array<{
    id: Exclude<AppView, 'landing'>;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Home', icon: LayoutDashboard },
    { id: 'analyzer', label: 'AI Design Analyzer', mobileLabel: 'Analyze', icon: ScanEye },
    { id: 'workspace', label: 'UI Code Generator', mobileLabel: 'Code', icon: Code2 },
    { id: 'history', label: 'Project History', mobileLabel: 'History', icon: FolderKanban },
    { id: 'settings', label: 'User Settings', mobileLabel: 'Settings', icon: Settings },
  ];

  const initials = settings.displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="min-h-screen bg-[#07070B] text-[#F1F2F6] flex flex-col lg:flex-row">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#0B0C13] border-r border-white/[0.07]">
        <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="font-display text-base font-bold tracking-tight text-white flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            title="Return to Landing Screen"
          >
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center">
              <Layers className="w-4 h-4 text-white" />
            </span>
            NEXORA AI
          </button>

          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            aria-label="Landing Home"
            title="Landing Screen"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4">
          <button
            type="button"
            onClick={onNewProject}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-violet-950/40 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>

        <nav className="px-3 space-y-1 flex-1 overflow-y-auto">
          <div className="px-3 pb-1.5 text-[11px] font-medium text-slate-500">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left whitespace-nowrap ${
                  isActive
                    ? 'bg-violet-600/15 text-white border border-violet-500/25'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-violet-300' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {projects.length > 0 && (
            <div className="pt-6">
              <div className="px-3 pb-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span>Recent Projects</span>
                <span className="tabular-nums">{projects.length}</span>
              </div>
              <div className="space-y-1">
                {projects.slice(0, 4).map((proj) => {
                  const isSelected = activeProject?.id === proj.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onSelectProject(proj.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer text-left ${
                        isSelected
                          ? 'bg-white/[0.07] text-white'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="truncate font-medium">{proj.title}</span>
                      <span className="text-[11px] text-slate-500 shrink-0 tabular-nums">
                        {formatRelativeTime(proj.updatedAt)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        <div className="p-3.5 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600/40 to-blue-600/40 border border-white/10 flex items-center justify-center text-xs font-semibold text-white shrink-0">
              {initials || 'NX'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate">
                {settings.displayName}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {settings.roleTitle}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        {/* Top Contextual Header */}
        <header className="sticky top-0 z-30 bg-[#07070B]/85 backdrop-blur-xl border-b border-white/[0.07] px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="lg:hidden w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="NEXORA AI Home"
            >
              <Layers className="w-4 h-4 text-white" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-display font-semibold text-white whitespace-nowrap shrink-0">
                {VIEW_LABELS[activeView]}
              </span>
              {activeProject && (activeView === 'analyzer' || activeView === 'workspace') && (
                <>
                  <span className="text-slate-600 shrink-0">/</span>
                  <span className="text-slate-400 truncate max-w-[160px] sm:max-w-[280px]">
                    {activeProject.title}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onQuickUpload}
              className="px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.09] text-slate-200 text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Upload Screenshot</span>
              <span className="sm:hidden">Upload</span>
            </button>
            <button
              type="button"
              onClick={onNewProject}
              className="px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Project</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      {/* Compact Mobile / Tablet Bottom Navigation (<= 15% viewport height, >=44px touch targets) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[#0B0C13]/95 backdrop-blur-xl border-t border-white/[0.08] px-2 flex items-center justify-around"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`min-w-[56px] min-h-[44px] px-2 py-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive ? 'text-violet-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
