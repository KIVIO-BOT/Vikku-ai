import React, { useState } from 'react';
import { Check, Download, RotateCcw, Trash2 } from 'lucide-react';
import type {
  NexoraProject,
  PreviewDevice,
  TargetFramework,
  UserSettings,
} from '../types/nexora';
import { downloadTextFile } from '../utils/imageHelpers';
import { DEFAULT_SETTINGS } from '../utils/storage';

interface SettingsViewProps {
  settings: UserSettings;
  projects: NexoraProject[];
  onUpdateSettings: (next: UserSettings) => void;
  onClearHistory: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  projects,
  onUpdateSettings,
  onClearHistory,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const updateField = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    onUpdateSettings({ ...settings, [key]: value });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1600);
  };

  const handleExportBackup = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'NEXORA AI',
        settings,
        projects,
      },
      null,
      2
    );
    downloadTextFile(`nexora-ai-backup-${Date.now()}.json`, payload);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            User Settings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Customize workspace defaults, target frameworks, and local project backups.
          </p>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
            <Check className="w-3.5 h-3.5" />
            Preferences saved
          </span>
        )}
      </div>

      {/* Profile Preferences */}
      <section className="rounded-2xl p-6 bg-[#0E0F18] border border-white/[0.07] space-y-5">
        <h2 className="font-display text-base font-semibold text-white">
          Workspace Profile
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-display-name"
              className="text-xs font-medium text-slate-300 block"
            >
              Display Name
            </label>
            <input
              id="settings-display-name"
              type="text"
              value={settings.displayName}
              onChange={(e) => updateField('displayName', e.target.value)}
              className="w-full rounded-xl bg-[#07080D] border border-white/[0.09] focus:border-violet-500 focus:outline-none px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="settings-role-title"
              className="text-xs font-medium text-slate-300 block"
            >
              Role / Team
            </label>
            <input
              id="settings-role-title"
              type="text"
              value={settings.roleTitle}
              onChange={(e) => updateField('roleTitle', e.target.value)}
              className="w-full rounded-xl bg-[#07080D] border border-white/[0.09] focus:border-violet-500 focus:outline-none px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </div>
      </section>

      {/* Code Generation & Workspace Defaults */}
      <section className="rounded-2xl p-6 bg-[#0E0F18] border border-white/[0.07] space-y-6">
        <h2 className="font-display text-base font-semibold text-white">
          Code &amp; Preview Defaults
        </h2>

        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-300">
            Default Target Framework
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'react', label: 'React' },
                { id: 'html', label: 'HTML, CSS & JS' },
                { id: 'tailwind', label: 'Tailwind CSS' },
              ] as Array<{ id: TargetFramework; label: string }>
            ).map((fw) => (
              <button
                key={fw.id}
                type="button"
                onClick={() => updateField('defaultFramework', fw.id)}
                className={`px-4 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  settings.defaultFramework === fw.id
                    ? 'bg-violet-600 border-violet-500 text-white'
                    : 'bg-[#07080D] border-white/[0.08] text-slate-400 hover:text-white'
                }`}
              >
                {fw.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">
              Default Preview Viewport
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'desktop', label: 'Desktop' },
                  { id: 'tablet', label: 'Tablet' },
                  { id: 'mobile', label: 'Mobile' },
                ] as Array<{ id: PreviewDevice; label: string }>
              ).map((dev) => (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => updateField('defaultPreviewDevice', dev.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    settings.defaultPreviewDevice === dev.id
                      ? 'bg-blue-600/25 border-blue-500/40 text-blue-200'
                      : 'bg-[#07080D] border-white/[0.08] text-slate-400 hover:text-white'
                  }`}
                >
                  {dev.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">
              Default Workspace Layout
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'split', label: 'Split View' },
                  { id: 'preview', label: 'Preview First' },
                  { id: 'code', label: 'Code First' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => updateField('defaultWorkspaceMode', mode.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    settings.defaultWorkspaceMode === mode.id
                      ? 'bg-blue-600/25 border-blue-500/40 text-blue-200'
                      : 'bg-[#07080D] border-white/[0.08] text-slate-400 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 pt-2 border-t border-white/[0.06] cursor-pointer">
          <div>
            <div className="text-sm font-medium text-slate-200">
              Open Code Workspace automatically after generation
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Transitions straight to the live preview and editor once code finishes
              generating.
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.autoSwitchToWorkspace}
            onChange={(e) => updateField('autoSwitchToWorkspace', e.target.checked)}
            className="w-4 h-4 accent-violet-600 cursor-pointer"
          />
        </label>
      </section>

      {/* Data & Backup */}
      <section className="rounded-2xl p-6 bg-[#0E0F18] border border-white/[0.07] space-y-4">
        <h2 className="font-display text-base font-semibold text-white">
          Local Data &amp; Backups
        </h2>
        <p className="text-xs text-slate-400">
          Projects are stored locally in your browser ({projects.length} saved{' '}
          {projects.length === 1 ? 'project' : 'projects'}). Export a JSON archive at
          any time.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-white inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export All Projects (JSON)
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings(DEFAULT_SETTINGS)}
            className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-slate-300 inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Preferences
          </button>

          {projects.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-4 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/25 text-xs font-medium text-rose-300 inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Project History
            </button>
          )}

          {confirmClear && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Delete All
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2 rounded-xl bg-white/[0.05] text-xs text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
