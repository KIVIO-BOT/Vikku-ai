export type TargetFramework = 'react' | 'html' | 'tailwind';

export type AppView =
  | 'landing'
  | 'dashboard'
  | 'analyzer'
  | 'workspace'
  | 'history'
  | 'settings';

export type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

export interface UploadedScreenshot {
  id: string;
  name: string;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  dataUrl: string; // data:image/...;base64,...
  base64: string; // raw base64 without data URI prefix
  width?: number;
  height?: number;
  sizeBytes?: number;
  addedAt: number;
}

export interface ColorSwatch {
  name: string;
  hex: string;
  role: string;
  usage: string;
}

export interface VisibleComponentItem {
  name: string;
  category: string;
  placement: string;
  description: string;
}

export interface DesignAnalysis {
  suggestedProjectTitle: string;
  detectedDomain: string;
  appSummary: string;
  overallLayoutAndStructure: {
    summary: string;
    gridSystem: string;
    viewportType: string;
    visualFlow: string;
  };
  headerAndNavigation: {
    pattern: string;
    items: string[];
    positioning: string;
    actions: string;
  };
  buttonsAndInputs: {
    primaryActions: string;
    secondaryActions: string;
    formControls: string;
    interactionStates: string;
  };
  cardsAndSections: {
    containerStyle: string;
    elevation: string;
    contentGrouping: string;
    sectionOrder: string[];
  };
  colorsAndBackground: {
    backgroundStyle: string;
    contrastNotes: string;
    palette: ColorSwatch[];
  };
  typographyAndHierarchy: {
    fontStyle: string;
    headingScale: string;
    bodyScale: string;
    hierarchyNotes: string;
  };
  spacingAndAlignment: {
    density: string;
    paddingSystem: string;
    alignmentRules: string;
  };
  platformAndResponsiveness: {
    detectedPlatform: 'Mobile' | 'Desktop' | 'Tablet' | 'Multi-Screen';
    breakpointHints: string;
    responsiveAdaptations: string;
  };
  visibleUiComponents: VisibleComponentItem[];
}

export interface GeneratedFile {
  filename: string;
  language: 'tsx' | 'typescript' | 'html' | 'css' | 'javascript' | 'json';
  code: string;
}

export interface GeneratedCodeBundle {
  framework: TargetFramework;
  summary: string;
  files: GeneratedFile[];
  previewHtml: string;
  generatedAt: number;
  promptUsed?: string;
}

export interface NexoraProject {
  id: string;
  title: string;
  instructions: string;
  screenshots: UploadedScreenshot[];
  analysis: DesignAnalysis | null;
  generatedBundles: Partial<Record<TargetFramework, GeneratedCodeBundle>>;
  activeFramework: TargetFramework;
  createdAt: number;
  updatedAt: number;
}

export interface UserSettings {
  displayName: string;
  roleTitle: string;
  defaultFramework: TargetFramework;
  defaultPreviewDevice: PreviewDevice;
  defaultWorkspaceMode: 'split' | 'preview' | 'code';
  autoSwitchToWorkspace: boolean;
}
