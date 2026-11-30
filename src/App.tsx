import { useEffect, useRef, useState } from 'react';
import type {
  AppView,
  DesignAnalysis,
  GeneratedCodeBundle,
  NexoraProject,
  TargetFramework,
  UploadedScreenshot,
  UserSettings,
} from './types/nexora';
import type { SampleScreenshotPreset } from './constants/samples';
import {
  clearProjectsStorage,
  createNewProject,
  loadProjects,
  loadSettings,
  saveProjects,
  saveSettings,
} from './utils/storage';
import {
  fileToUploadedScreenshot,
  urlToUploadedScreenshot,
} from './utils/imageHelpers';
import { LandingScreen } from './components/LandingScreen';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { AnalyzerView } from './components/AnalyzerView';
import { CodeWorkspaceView } from './components/CodeWorkspaceView';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [projects, setProjects] = useState<NexoraProject[]>(() => loadProjects());
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(() => {
    const existing = loadProjects();
    return existing[0]?.id ?? null;
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const quickUploadInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    const result = saveProjects(projects);
    if (result.trimmed) {
      showToast('Browser storage full: kept your 6 most recent projects.');
    }
  }, [projects]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null;

  const ensureActiveProject = (): NexoraProject => {
    if (activeProject) return activeProject;
    const fresh = createNewProject(settings.defaultFramework);
    setProjects((prev) => [fresh, ...prev]);
    setActiveProjectId(fresh.id);
    return fresh;
  };

  const updateProject = (
    projectId: string,
    updater: (proj: NexoraProject) => NexoraProject
  ) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? updater(p) : p))
    );
  };

  const handleNewProject = () => {
    const fresh = createNewProject(settings.defaultFramework);
    setProjects((prev) => [fresh, ...prev]);
    setActiveProjectId(fresh.id);
    setApiError(null);
    setActiveView('analyzer');
  };

  const handleFilesDropped = async (fileList: FileList | File[]) => {
    try {
      const files = Array.from(fileList).slice(0, 6);
      const screenshots = await Promise.all(files.map(fileToUploadedScreenshot));
      const fresh = createNewProject(settings.defaultFramework);
      const firstName = screenshots[0]?.name.replace(/\.[^/.]+$/, '') || 'New Interface';
      const populated: NexoraProject = {
        ...fresh,
        title: firstName,
        screenshots,
        updatedAt: Date.now(),
      };
      setProjects((prev) => [populated, ...prev]);
      setActiveProjectId(populated.id);
      setApiError(null);
      setActiveView('analyzer');
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Unable to load uploaded screenshot.'
      );
      setActiveView('analyzer');
    }
  };

  const handleTrySample = async (preset: SampleScreenshotPreset) => {
    try {
      const shot = await urlToUploadedScreenshot(preset.imageUrl, preset.filename);
      const fresh = createNewProject(settings.defaultFramework);
      const populated: NexoraProject = {
        ...fresh,
        title: preset.title,
        instructions: preset.suggestedInstructions,
        screenshots: [shot],
        updatedAt: Date.now(),
      };
      setProjects((prev) => [populated, ...prev]);
      setActiveProjectId(populated.id);
      setApiError(null);
      setActiveView('analyzer');
      showToast(`Loaded "${preset.title}" sample screenshot.`);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Failed to load sample interface.'
      );
      setActiveView('analyzer');
    }
  };

  const handleAnalyze = async (targetProj?: NexoraProject) => {
    const proj = targetProj ?? activeProject;
    if (!proj || proj.screenshots.length === 0) return;

    setIsAnalyzing(true);
    setApiError(null);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: proj.screenshots.map((s) => ({
            mimeType: s.mimeType,
            data: s.base64,
            name: s.name,
          })),
          instructions: proj.instructions,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze screenshot.');
      }

      const analysis: DesignAnalysis = data.analysis;
      updateProject(proj.id, (p) => ({
        ...p,
        title:
          p.title === 'Untitled Interface' || !p.title.trim()
            ? analysis.suggestedProjectTitle || p.title
            : p.title,
        analysis,
        updatedAt: Date.now(),
      }));
      showToast('Interface analysis complete.');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateCode = async (
    framework: TargetFramework,
    refinementPrompt?: string
  ) => {
    const proj = activeProject;
    if (!proj || proj.screenshots.length === 0) return;

    setIsGenerating(true);
    setApiError(null);
    try {
      const existingBundle = proj.generatedBundles[framework];
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: proj.screenshots.map((s) => ({
            mimeType: s.mimeType,
            data: s.base64,
            name: s.name,
          })),
          analysis: proj.analysis,
          framework,
          instructions: proj.instructions,
          refinementPrompt,
          existingFiles: refinementPrompt ? existingBundle?.files : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Code generation failed.');
      }

      const bundle: GeneratedCodeBundle = {
        framework,
        summary: data.summary,
        files: data.files,
        previewHtml: data.previewHtml,
        generatedAt: Date.now(),
        promptUsed: refinementPrompt,
      };

      updateProject(proj.id, (p) => ({
        ...p,
        activeFramework: framework,
        generatedBundles: {
          ...p.generatedBundles,
          [framework]: bundle,
        },
        updatedAt: Date.now(),
      }));

      if (settings.autoSwitchToWorkspace && activeView !== 'workspace') {
        setActiveView('workspace');
      }
      showToast(
        refinementPrompt
          ? 'UI code refined successfully.'
          : 'UI code generated successfully.'
      );
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Code generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateBundleFile = (
    framework: TargetFramework,
    filename: string,
    newCode: string
  ) => {
    if (!activeProject) return;
    updateProject(activeProject.id, (p) => {
      const bundle = p.generatedBundles[framework];
      if (!bundle) return p;
      const updatedFiles = bundle.files.map((f) =>
        f.filename === filename ? { ...f, code: newCode } : f
      );
      const updatedPreview =
        filename === 'index.html' && framework !== 'react'
          ? newCode
          : bundle.previewHtml;
      return {
        ...p,
        generatedBundles: {
          ...p.generatedBundles,
          [framework]: {
            ...bundle,
            files: updatedFiles,
            previewHtml: updatedPreview,
          },
        },
        updatedAt: Date.now(),
      };
    });
  };

  const handleOpenProject = (
    projectId: string,
    targetView: 'analyzer' | 'workspace' = 'analyzer'
  ) => {
    setActiveProjectId(projectId);
    setApiError(null);
    setActiveView(targetView);
  };

  const handleDuplicateProject = (projectId: string) => {
    const source = projects.find((p) => p.id === projectId);
    if (!source) return;
    const now = Date.now();
    const copy: NexoraProject = {
      ...source,
      id: `proj_${now}_${Math.random().toString(36).slice(2, 7)}`,
      title: `${source.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    setProjects((prev) => [copy, ...prev]);
    setActiveProjectId(copy.id);
    showToast(`Duplicated "${source.title}".`);
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== projectId);
      if (activeProjectId === projectId) {
        setActiveProjectId(next[0]?.id ?? null);
      }
      return next;
    });
    showToast('Project removed.');
  };

  const handleClearHistory = () => {
    clearProjectsStorage();
    setProjects([]);
    setActiveProjectId(null);
    showToast('All saved projects cleared.');
  };

  // Hidden global quick-upload input for the header "Upload Screenshot" button
  const quickUploadInput = (
    <input
      ref={quickUploadInputRef}
      type="file"
      accept="image/png,image/jpeg,image/webp"
      multiple
      className="hidden"
      onChange={(e) => {
        if (e.target.files && e.target.files.length > 0) {
          void handleFilesDropped(e.target.files);
          e.target.value = '';
        }
      }}
    />
  );

  if (activeView === 'landing') {
    return (
      <>
        {quickUploadInput}
        <LandingScreen
          hasProjects={projects.length > 0}
          onEnterDashboard={() => setActiveView('dashboard')}
          onStartNewProject={handleNewProject}
          onTrySample={(preset) => void handleTrySample(preset)}
        />
      </>
    );
  }

  const currentProjectForStudio = activeProject ?? ensureActiveProject();

  return (
    <>
      {quickUploadInput}
      <AppShell
        activeView={activeView}
        onNavigate={(view) => {
          setApiError(null);
          setActiveView(view);
        }}
        onNewProject={handleNewProject}
        onQuickUpload={() => quickUploadInputRef.current?.click()}
        projects={projects}
        activeProject={activeProject}
        onSelectProject={(id) => handleOpenProject(id, 'analyzer')}
        settings={settings}
      >
        {activeView === 'dashboard' && (
          <DashboardView
            projects={projects}
            settings={settings}
            onNewProject={handleNewProject}
            onFilesDropped={(files) => void handleFilesDropped(files)}
            onTrySample={(preset) => void handleTrySample(preset)}
            onOpenProject={handleOpenProject}
            onDeleteProject={handleDeleteProject}
            onNavigate={(view) => setActiveView(view)}
          />
        )}

        {activeView === 'analyzer' && (
          <AnalyzerView
            project={currentProjectForStudio}
            isAnalyzing={isAnalyzing}
            isGenerating={isGenerating}
            error={apiError}
            onUpdateTitle={(title) =>
              updateProject(currentProjectForStudio.id, (p) => ({
                ...p,
                title,
                updatedAt: Date.now(),
              }))
            }
            onUpdateScreenshots={(screenshots: UploadedScreenshot[]) =>
              updateProject(currentProjectForStudio.id, (p) => ({
                ...p,
                screenshots,
                updatedAt: Date.now(),
              }))
            }
            onUpdateInstructions={(instructions) =>
              updateProject(currentProjectForStudio.id, (p) => ({
                ...p,
                instructions,
                updatedAt: Date.now(),
              }))
            }
            onAnalyze={() => void handleAnalyze(currentProjectForStudio)}
            onGenerateCode={(fw) => void handleGenerateCode(fw)}
            onTrySample={(preset) => void handleTrySample(preset)}
            onClearError={() => setApiError(null)}
          />
        )}

        {activeView === 'workspace' && (
          <CodeWorkspaceView
            project={currentProjectForStudio}
            defaultWorkspaceMode={settings.defaultWorkspaceMode}
            defaultPreviewDevice={settings.defaultPreviewDevice}
            isGenerating={isGenerating}
            error={apiError}
            onGenerateCode={(fw, refine) => void handleGenerateCode(fw, refine)}
            onUpdateBundleFile={handleUpdateBundleFile}
            onGoToAnalyzer={() => setActiveView('analyzer')}
            onClearError={() => setApiError(null)}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            projects={projects}
            activeProjectId={activeProject?.id ?? null}
            onOpenProject={handleOpenProject}
            onDuplicateProject={handleDuplicateProject}
            onDeleteProject={handleDeleteProject}
            onNewProject={handleNewProject}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            projects={projects}
            onUpdateSettings={setSettings}
            onClearHistory={handleClearHistory}
          />
        )}
      </AppShell>

      {/* Non-blocking Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-xl bg-[#141625] border border-violet-500/35 text-xs font-medium text-white shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
}
