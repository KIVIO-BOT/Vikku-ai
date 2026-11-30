import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, type GenerateContentResponse } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

interface ImagePayload {
  mimeType: string;
  data: string;
  name?: string;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check your key in the Settings > Secrets panel.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status: unknown }).status)
          : 0;
      const isRetryable = status === 429 || status >= 500;
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage =
    err instanceof Error ? err.message : 'An unexpected error occurred with the AI service.';
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status: unknown }).status)
      : 500;

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message:
        'Permission denied by Gemini API. Please verify your API key in Settings > Secrets.',
    };
  }
  if (status === 400 || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message:
        'Invalid request or API key. Please check your key in Settings > Secrets or verify the uploaded image format.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini API rate limit reached. Please wait a moment and try again, or check your billing quota in Settings > Secrets.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

function validateImages(images: unknown): ImagePayload[] {
  if (!Array.isArray(images) || images.length === 0) {
    throw new Error('At least one screenshot image is required.');
  }
  if (images.length > 6) {
    throw new Error('A maximum of 6 screenshots can be analyzed per request.');
  }
  return images.map((img, idx) => {
    if (!img || typeof img !== 'object') {
      throw new Error(`Invalid image payload at index ${idx}.`);
    }
    const { mimeType, data, name } = img as Record<string, unknown>;
    if (typeof mimeType !== 'string' || !ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new Error(
        `Unsupported image format at index ${idx}. Only PNG, JPG, and WEBP are allowed.`
      );
    }
    if (typeof data !== 'string' || data.length < 20) {
      throw new Error(`Missing or corrupted image data at index ${idx}.`);
    }
    return { mimeType, data, name: typeof name === 'string' ? name : undefined };
  });
}

const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    suggestedProjectTitle: {
      type: Type.STRING,
      description: 'Short, descriptive project title inferred from the UI.',
    },
    detectedDomain: {
      type: Type.STRING,
      description: 'Application category or domain (e.g., Fintech Mobile App, SaaS Analytics).',
    },
    appSummary: {
      type: Type.STRING,
      description: 'Concise 2-3 sentence executive overview of the interface and its core purpose.',
    },
    overallLayoutAndStructure: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        gridSystem: { type: Type.STRING },
        viewportType: { type: Type.STRING },
        visualFlow: { type: Type.STRING },
      },
      required: ['summary', 'gridSystem', 'viewportType', 'visualFlow'],
    },
    headerAndNavigation: {
      type: Type.OBJECT,
      properties: {
        pattern: { type: Type.STRING },
        items: { type: Type.ARRAY, items: { type: Type.STRING } },
        positioning: { type: Type.STRING },
        actions: { type: Type.STRING },
      },
      required: ['pattern', 'items', 'positioning', 'actions'],
    },
    buttonsAndInputs: {
      type: Type.OBJECT,
      properties: {
        primaryActions: { type: Type.STRING },
        secondaryActions: { type: Type.STRING },
        formControls: { type: Type.STRING },
        interactionStates: { type: Type.STRING },
      },
      required: ['primaryActions', 'secondaryActions', 'formControls', 'interactionStates'],
    },
    cardsAndSections: {
      type: Type.OBJECT,
      properties: {
        containerStyle: { type: Type.STRING },
        elevation: { type: Type.STRING },
        contentGrouping: { type: Type.STRING },
        sectionOrder: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['containerStyle', 'elevation', 'contentGrouping', 'sectionOrder'],
    },
    colorsAndBackground: {
      type: Type.OBJECT,
      properties: {
        backgroundStyle: { type: Type.STRING },
        contrastNotes: { type: Type.STRING },
        palette: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              hex: { type: Type.STRING },
              role: { type: Type.STRING },
              usage: { type: Type.STRING },
            },
            required: ['name', 'hex', 'role', 'usage'],
          },
        },
      },
      required: ['backgroundStyle', 'contrastNotes', 'palette'],
    },
    typographyAndHierarchy: {
      type: Type.OBJECT,
      properties: {
        fontStyle: { type: Type.STRING },
        headingScale: { type: Type.STRING },
        bodyScale: { type: Type.STRING },
        hierarchyNotes: { type: Type.STRING },
      },
      required: ['fontStyle', 'headingScale', 'bodyScale', 'hierarchyNotes'],
    },
    spacingAndAlignment: {
      type: Type.OBJECT,
      properties: {
        density: { type: Type.STRING },
        paddingSystem: { type: Type.STRING },
        alignmentRules: { type: Type.STRING },
      },
      required: ['density', 'paddingSystem', 'alignmentRules'],
    },
    platformAndResponsiveness: {
      type: Type.OBJECT,
      properties: {
        detectedPlatform: {
          type: Type.STRING,
          description: 'Must be one of: Mobile, Desktop, Tablet, Multi-Screen',
        },
        breakpointHints: { type: Type.STRING },
        responsiveAdaptations: { type: Type.STRING },
      },
      required: ['detectedPlatform', 'breakpointHints', 'responsiveAdaptations'],
    },
    visibleUiComponents: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          category: { type: Type.STRING },
          placement: { type: Type.STRING },
          description: { type: Type.STRING },
        },
        required: ['name', 'category', 'placement', 'description'],
      },
    },
  },
  required: [
    'suggestedProjectTitle',
    'detectedDomain',
    'appSummary',
    'overallLayoutAndStructure',
    'headerAndNavigation',
    'buttonsAndInputs',
    'cardsAndSections',
    'colorsAndBackground',
    'typographyAndHierarchy',
    'spacingAndAlignment',
    'platformAndResponsiveness',
    'visibleUiComponents',
  ],
};

const codeGenerationSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'Concise engineering summary of the recreated interface and files.',
    },
    files: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          filename: { type: Type.STRING },
          language: {
            type: Type.STRING,
            description: 'One of: tsx, typescript, html, css, javascript, json',
          },
          code: { type: Type.STRING },
        },
        required: ['filename', 'language', 'code'],
      },
    },
    previewHtml: {
      type: Type.STRING,
      description:
        'A complete, self-contained HTML5 document (<!DOCTYPE html>...) with Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"></script>) and inline <script>/<style> that renders an interactive, visually faithful recreation of the UI for sandboxed iframe preview.',
    },
  },
  required: ['summary', 'files', 'previewHtml'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '35mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'nexora-ai' });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const images = validateImages(req.body?.images);
      const instructions =
        typeof req.body?.instructions === 'string' ? req.body.instructions.trim() : '';

      const ai = getAiClient();

      const imageParts = images.map((img) => ({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data,
        },
      }));

      const promptText = [
        'You are NEXORA AI, a senior principal UI/UX architect and frontend reverse-engineering engine.',
        `Analyze the ${images.length} uploaded UI screenshot${images.length > 1 ? 's' : ''} thoroughly and precisely.`,
        'Identify every structural and visual detail needed for an engineer to recreate this interface faithfully:',
        '1. Overall layout and structure (grid columns, sidebar vs topbar, regions, flow)',
        '2. Header and navigation (exact nav items, search bars, action controls, bottom tabs)',
        '3. Buttons and input fields (CTA hierarchy, radii, states, inputs, filters)',
        '4. Cards and sections (surface treatments, borders, elevation, section ordering)',
        '5. Colors and background (provide accurate hex codes extracted visually with exact roles)',
        '6. Typography and visual hierarchy (weights, scales, numeric alignment)',
        '7. Spacing and alignment (padding rhythm, gaps, grid alignment)',
        '8. Mobile or desktop layout detection and responsive strategy',
        '9. Complete inventory of visible UI components (charts, tables, cards, modals, avatars, etc.)',
        instructions ? `\nUser design notes & customization instructions:\n"${instructions}"` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const response: GenerateContentResponse = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: {
            parts: [...imageParts, { text: promptText }],
          },
          config: {
            systemInstruction:
              'You perform deep visual UI reverse-engineering. Always return accurate, concrete technical observations grounded strictly in what is visible in the screenshot(s). Provide valid hex color codes.',
            responseMimeType: 'application/json',
            responseSchema: analysisResponseSchema,
          },
        })
      );

      const rawText = (response.text ?? '{}').trim();
      const analysis = JSON.parse(rawText);
      res.json({ analysis });
    } catch (err: unknown) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/generate', async (req: Request, res: Response) => {
    try {
      const images = validateImages(req.body?.images);
      const rawFramework = req.body?.framework;
      if (rawFramework !== 'react' && rawFramework !== 'html' && rawFramework !== 'tailwind') {
        res.status(400).json({ error: 'Framework must be react, html, or tailwind.' });
        return;
      }
      const framework: 'react' | 'html' | 'tailwind' = rawFramework;

      const analysis = req.body?.analysis ?? null;
      const instructions =
        typeof req.body?.instructions === 'string' ? req.body.instructions.trim() : '';
      const refinementPrompt =
        typeof req.body?.refinementPrompt === 'string'
          ? req.body.refinementPrompt.trim()
          : '';
      const existingFiles = Array.isArray(req.body?.existingFiles)
        ? req.body.existingFiles
        : null;

      const ai = getAiClient();

      const imageParts = images.map((img) => ({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data,
        },
      }));

      const frameworkInstructions: Record<'react' | 'html' | 'tailwind', string> = {
        react:
          'Generate clean, modular, production-ready React + TypeScript + Tailwind CSS code. Include `src/App.tsx` and well-structured subcomponents (e.g., `src/components/Sidebar.tsx`, `src/components/MetricsGrid.tsx`, etc.). Use lucide-react icons or clean inline SVGs, interactive React state (tabs, filters, modals, search), and realistic domain data matching the screenshot.',
        html:
          'Generate clean semantic HTML5, modern CSS3 (with CSS custom properties, Flexbox/Grid, responsive media queries), and vanilla JavaScript. Provide `index.html`, `styles.css`, and `app.js` with working interactive states (tabs, search filtering, dropdowns, toggles).',
        tailwind:
          'Generate clean, utility-first Tailwind CSS code. Provide `index.html` (ready-to-use semantic HTML with rich Tailwind CSS classes and interactive JS), `tailwind.config.js` with extracted theme color/font tokens, and `components.html` showcasing extracted reusable component patterns.',
      };

      const promptParts: string[] = [
        'You are NEXORA AI, an expert frontend engineer recreating a UI from visual screenshots.',
        `TARGET FRAMEWORK: ${framework.toUpperCase()}`,
        frameworkInstructions[framework],
        '',
        'CRITICAL REQUIREMENTS FOR OUTPUT:',
        '1. Recreate the layout, visual hierarchy, color palette, typography, cards, navigation, charts (use clean inline SVGs or canvas charts that actually render!), and data tables visible in the screenshot(s).',
        '2. Make every navigation tab, filter button, search bar, or toggle genuinely interactive.',
        '3. Avoid external broken image URLs — use clean inline SVGs, CSS gradients, or initials avatars instead of broken stock photo URLs.',
        '4. In `previewHtml`, output a COMPLETE, self-contained HTML5 document (`<!DOCTYPE html>...`) that loads `<script src="https://cdn.tailwindcss.com"></script>` and Google Fonts, and renders the exact recreated UI cleanly and responsively with working vanilla JS interactivity so it looks sharp in an iframe.',
      ];

      if (analysis) {
        promptParts.push(
          `\nSTRUCTURED DESIGN ANALYSIS TO FOLLOW:\n${JSON.stringify(analysis, null, 2)}`
        );
      }
      if (instructions) {
        promptParts.push(`\nUSER DESIGN INSTRUCTIONS:\n${instructions}`);
      }
      if (refinementPrompt) {
        promptParts.push(`\nREFINEMENT REQUEST ON CURRENT CODE:\n${refinementPrompt}`);
      }
      if (existingFiles && existingFiles.length > 0) {
        const snippet = existingFiles
          .slice(0, 4)
          .map(
            (f: { filename?: string; code?: string }) =>
              `--- ${f.filename ?? 'file'} ---\n${String(f.code ?? '').slice(0, 6000)}`
          )
          .join('\n\n');
        promptParts.push(`\nEXISTING CODE CONTEXT:\n${snippet}`);
      }

      const response: GenerateContentResponse = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: {
            parts: [...imageParts, { text: promptParts.join('\n') }],
          },
          config: {
            systemInstruction:
              'You generate clean, faithful, production-grade frontend code and a 100% self-contained runnable previewHtml document. Ensure previewHtml has no external broken assets, uses crisp spacing and contrast, and accurately mirrors the screenshot.',
            responseMimeType: 'application/json',
            responseSchema: codeGenerationSchema,
          },
        })
      );

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json({
        framework,
        summary: parsed.summary || 'Generated interface code.',
        files: Array.isArray(parsed.files) ? parsed.files : [],
        previewHtml: typeof parsed.previewHtml === 'string' ? parsed.previewHtml : '',
      });
    } catch (err: unknown) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXORA AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NEXORA AI server:', err);
  process.exit(1);
});
