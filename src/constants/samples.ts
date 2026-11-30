export const HERO_BLUEPRINT_IMAGE =
  '/src/assets/images/hero_interface_blueprint_1796049701427.jpg';

export interface SampleScreenshotPreset {
  id: string;
  title: string;
  category: string;
  platform: 'Mobile' | 'Desktop';
  imageUrl: string;
  filename: string;
  suggestedInstructions: string;
}

export const SAMPLE_SCREENSHOT_PRESETS: SampleScreenshotPreset[] = [
  {
    id: 'sample-fintech-mobile',
    title: 'Astra Wealth Portfolio',
    category: 'Mobile Fintech',
    platform: 'Mobile',
    imageUrl: '/src/assets/images/sample_mobile_fintech_1796049702982.jpg',
    filename: 'astra-wealth-mobile.jpg',
    suggestedInstructions:
      'Preserve the mobile frame proportions, interactive portfolio area chart, asset activity rows, and bottom navigation tabs.',
  },
  {
    id: 'sample-saas-analytics',
    title: 'DataPulse Cloud Console',
    category: 'SaaS Dashboard',
    platform: 'Desktop',
    imageUrl: '/src/assets/images/sample_saas_analytics_1796049702529.jpg',
    filename: 'datapulse-dashboard.jpg',
    suggestedInstructions:
      'Keep the fixed left sidebar navigation, 4-column KPI cards with sparklines, monthly dual-series traffic chart, and filterable activity table.',
  },
];
