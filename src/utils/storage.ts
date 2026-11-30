import type { NexoraProject, TargetFramework, UserSettings } from '../types/nexora';

const PROJECTS_KEY = 'nexora_ai_projects_v1';
const SETTINGS_KEY = 'nexora_ai_settings_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  displayName: 'Alex Mercer',
  roleTitle: 'Product Designer',
  defaultFramework: 'react',
  defaultPreviewDevice: 'desktop',
  defaultWorkspaceMode: 'split',
  autoSwitchToWorkspace: true,
};

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors silently
  }
}

export function loadProjects(): NexoraProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects: NexoraProject[]): { ok: boolean; trimmed: boolean } {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    return { ok: true, trimmed: false };
  } catch {
    // If localStorage quota is exceeded due to large base64 screenshots, keep most recent 6 projects
    try {
      const trimmedList = projects.slice(0, 6);
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(trimmedList));
      return { ok: true, trimmed: true };
    } catch {
      return { ok: false, trimmed: false };
    }
  }
}

export function clearProjectsStorage(): void {
  try {
    localStorage.removeItem(PROJECTS_KEY);
  } catch {
    // Ignore
  }
}

export function createNewProject(defaultFramework: TargetFramework = 'react'): NexoraProject {
  const now = Date.now();
  return {
    id: `proj_${now}_${Math.random().toString(36).slice(2, 7)}`,
    title: 'Untitled Interface',
    instructions: '',
    screenshots: [],
    analysis: null,
    generatedBundles: {},
    activeFramework: defaultFramework,
    createdAt: now,
    updatedAt: now,
  };
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
