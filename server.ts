import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_PLATFORMS = new Set([
  'Instagram',
  'LinkedIn',
  'X (Twitter)',
  'TikTok',
  'Facebook',
  'Pinterest',
  'General / SEO Alt-Text',
]);

const ALLOWED_TONES = new Set([
  'Casual',
  'Professional',
  'Witty / Funny',
  'Inspirational',
  'Aesthetic / Minimalist',
  'Engaging / Question-based',
]);

const ALLOWED_LENGTHS = new Set(['Short', 'Medium', 'Long']);

interface GenerateCaptionsBody {
  imageBase64?: unknown;
  mimeType?: unknown;
  platform?: unknown;
  tone?: unknown;
  length?: unknown;
  includeEmojis?: unknown;
  includeHashtags?: unknown;
  context?: unknown;
  variationCount?: unknown;
}

interface CaptionResult {
  angle: string;
  text: string;
}

interface GeminiCaptionResponse {
  sceneSummary: string;
  captions: CaptionResult[];
}

function getPlatformGuidance(platform: string): string {
  switch (platform) {
    case 'Instagram':
      return 'Instagram: Lead with a scroll-stopping hook in the opening line, use clean readable spacing, and pair with a natural call-to-action or reflection.';
    case 'LinkedIn':
      return 'LinkedIn: Write an insightful, credible post suitable for a professional feed, highlighting a takeaway, lesson, or behind-the-scenes perspective.';
    case 'X (Twitter)':
      return 'X (Twitter): Keep the entire caption punchy and strictly under 280 characters total (including any emojis and hashtags).';
    case 'TikTok':
      return 'TikTok: Use crisp, conversational, high-retention social phrasing with a snappy hook that invites comments.';
    case 'Facebook':
      return 'Facebook: Warm, relatable, community-friendly phrasing that encourages friends or followers to chime in.';
    case 'Pinterest':
      return 'Pinterest: Search-friendly, descriptive, aspirational copy rich with natural visual keywords for discovery.';
    case 'General / SEO Alt-Text':
      return 'General / SEO Alt-Text: Objective, vivid, accessible image descriptions detailing subject, setting, composition, and lighting without filler like "Image of" or "Photo showing".';
    default:
      return 'Social media caption tailored to the image.';
  }
}

function getLengthGuidance(length: string): string {
  switch (length) {
    case 'Short':
      return 'Short: Strictly 1 concise, impactful sentence.';
    case 'Medium':
      return 'Medium: 2 to 3 well-paced sentences.';
    case 'Long':
      return 'Long: Storytelling format (4 to 6 sentences across 2 short paragraphs) with vivid narrative detail.';
    default:
      return 'Medium: 2 to 3 sentences.';
  }
}

function stripDataUrlPrefix(rawBase64: string): { base64: string; detectedMime?: string } {
  const match = /^data:([^;]+);base64,(.+)$/s.exec(rawBase64.trim());
  if (match) {
    return { base64: match[2].replace(/\s+/g, ''), detectedMime: match[1].toLowerCase() };
  }
  return { base64: rawBase64.replace(/\s+/g, '') };
}

function isValidBase64(str: string): boolean {
  if (!str || str.length < 16) return false;
  return /^[A-Za-z0-9+/]+={0,2}$/.test(str);
}

function getErrorStatusAndCode(err: unknown): { status: number; code: string; message: string } {
  const errObj = err as { status?: number; code?: number; message?: string } | undefined;
  const rawMessage = errObj?.message || 'Unexpected error while generating captions.';
  const status = typeof errObj?.status === 'number' ? errObj.status : typeof errObj?.code === 'number' ? errObj.code : 500;

  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      code: 'RATE_LIMIT',
      message: 'API rate limit reached. Please wait a few seconds and try again.',
    };
  }

  if (
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    status === 401 ||
    status === 403
  ) {
    return {
      status: 403,
      code: 'INVALID_API_KEY',
      message: 'API key could not be verified. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  if (rawMessage.includes('NOT_FOUND') || status === 404) {
    return {
      status: 502,
      code: 'MODEL_UNAVAILABLE',
      message: 'The vision model is currently unavailable. Please try again shortly.',
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    code: 'GENERATION_FAILED',
    message: 'Could not generate captions for this image. Please try again.',
  };
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: Parameters<typeof ai.models.generateContent>[0],
  maxRetries = 2
) {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (error) {
      lastError = error;
      const errObj = error as { status?: number; message?: string };
      const status = errObj?.status;
      const retryable = status === 503 || status === 500 || errObj?.message?.includes('fetch failed');
      if (!retryable || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 500 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '16mb' }));

  // Catch oversized JSON payloads gracefully
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    const bodyErr = err as { type?: string; status?: number };
    if (bodyErr?.type === 'entity.too.large' || bodyErr?.status === 413) {
      res.status(413).json({
        error: 'Image exceeds the 10MB upload limit. Please compress or choose a smaller file.',
        code: 'FILE_TOO_LARGE',
      });
      return;
    }
    if (err instanceof SyntaxError) {
      res.status(400).json({
        error: 'Malformed JSON request body.',
        code: 'INVALID_REQUEST',
      });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/generate-captions', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
          code: 'MISSING_API_KEY',
        });
        return;
      }

      const body = (req.body || {}) as GenerateCaptionsBody;

      if (typeof body.imageBase64 !== 'string' || !body.imageBase64.trim()) {
        res.status(400).json({
          error: 'Please upload or select an image before generating captions.',
          code: 'MISSING_IMAGE',
        });
        return;
      }

      const { base64: cleanBase64, detectedMime } = stripDataUrlPrefix(body.imageBase64);
      const rawMime = typeof body.mimeType === 'string' ? body.mimeType.toLowerCase().trim() : detectedMime || '';
      const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;

      if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
        res.status(400).json({
          error: 'Unsupported file format. Please upload a JPG, PNG, or WEBP image.',
          code: 'UNSUPPORTED_FORMAT',
        });
        return;
      }

      if (!isValidBase64(cleanBase64)) {
        res.status(400).json({
          error: 'The uploaded image data appears corrupted. Please try another file.',
          code: 'INVALID_IMAGE',
        });
        return;
      }

      const decodedBytes = Buffer.from(cleanBase64, 'base64').length;
      if (decodedBytes > MAX_IMAGE_BYTES) {
        res.status(413).json({
          error: 'Image exceeds the 10MB limit. Please choose an image under 10MB.',
          code: 'FILE_TOO_LARGE',
        });
        return;
      }

      const platform =
        typeof body.platform === 'string' && ALLOWED_PLATFORMS.has(body.platform)
          ? body.platform
          : 'Instagram';
      const tone =
        typeof body.tone === 'string' && ALLOWED_TONES.has(body.tone) ? body.tone : 'Casual';
      const length =
        typeof body.length === 'string' && ALLOWED_LENGTHS.has(body.length)
          ? body.length
          : 'Medium';
      const includeEmojis = Boolean(body.includeEmojis);
      const includeHashtags = Boolean(body.includeHashtags);
      const context =
        typeof body.context === 'string' ? body.context.trim().slice(0, 400) : '';
      const rawCount = typeof body.variationCount === 'number' ? body.variationCount : 4;
      const variationCount = Math.min(5, Math.max(3, Math.round(rawCount)));

      const isAltText = platform === 'General / SEO Alt-Text';

      const systemInstruction = [
        'You are an expert visual strategist, social media copywriter, and accessibility specialist.',
        'Analyze the provided image carefully—identify subjects, mood, lighting, color palette, setting, action, and subtle storytelling details.',
        `Generate exactly ${variationCount} genuinely distinct caption variations. Each variation must take a different creative angle (e.g., Observational Detail, Narrative Hook, Direct Statement, Reflective Question) rather than rewording the same sentence.`,
        getPlatformGuidance(platform),
        `Tone: ${tone}. Maintain this voice consistently across every variation.`,
        getLengthGuidance(length),
        isAltText
          ? 'Do NOT include hashtags or emojis for SEO Alt-Text.'
          : includeEmojis
            ? 'Emojis: Include 1 to 3 tasteful, contextually relevant emojis placed naturally.'
            : 'Emojis: Strictly DO NOT use any emojis anywhere in the captions.',
        isAltText
          ? ''
          : includeHashtags
            ? 'Hashtags: Append 3 to 5 relevant, specific hashtags at the end of each caption (avoid generic spam tags).'
            : 'Hashtags: Strictly DO NOT include any hashtags (#) anywhere in the captions.',
        context
          ? `Additional user context to weave in naturally when relevant: "${context}"`
          : 'No extra text context provided; rely purely on the visual details in the image.',
      ]
        .filter(Boolean)
        .join('\n');

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await generateWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: normalizedMime,
                data: cleanBase64,
              },
            },
            {
              text: `Write ${variationCount} distinct ${platform} captions in a ${tone} tone (${length} length).`,
            },
          ],
        },
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sceneSummary: {
                type: Type.STRING,
                description: 'One concise sentence summarizing what is visible in the image.',
              },
              captions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    angle: {
                      type: Type.STRING,
                      description: 'Short 2-3 word title describing this caption angle.',
                    },
                    text: {
                      type: Type.STRING,
                      description: 'The complete caption text ready to copy and paste.',
                    },
                  },
                  required: ['angle', 'text'],
                },
              },
            },
            required: ['sceneSummary', 'captions'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'The AI model returned an empty response. Please try regenerating.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as GeminiCaptionResponse;
      if (!Array.isArray(parsed.captions) || parsed.captions.length === 0) {
        res.status(502).json({
          error: 'Captions could not be structured properly. Please try again.',
          code: 'INVALID_OUTPUT',
        });
        return;
      }

      res.json({
        sceneSummary: typeof parsed.sceneSummary === 'string' ? parsed.sceneSummary : '',
        captions: parsed.captions.slice(0, variationCount).map((item, idx) => ({
          id: `cap-${Date.now()}-${idx}`,
          angle: typeof item.angle === 'string' && item.angle.trim() ? item.angle.trim() : `Variation ${idx + 1}`,
          text: typeof item.text === 'string' ? item.text.trim() : '',
        })),
      });
    } catch (error) {
      console.error('Caption generation error:', error);
      const mapped = getErrorStatusAndCode(error);
      res.status(mapped.status).json({
        error: mapped.message,
        code: mapped.code,
      });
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
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FrameNote server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
