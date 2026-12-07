export type PlatformOption =
  | 'Instagram'
  | 'LinkedIn'
  | 'X (Twitter)'
  | 'TikTok'
  | 'Facebook'
  | 'Pinterest'
  | 'General / SEO Alt-Text';

export type ToneOption =
  | 'Casual'
  | 'Professional'
  | 'Witty / Funny'
  | 'Inspirational'
  | 'Aesthetic / Minimalist'
  | 'Engaging / Question-based';

export type LengthOption = 'Short' | 'Medium' | 'Long';

export interface PlatformMeta {
  id: PlatformOption;
  shortLabel: string;
  charLimit: number;
  limitLabel: string;
}

export const PLATFORMS: PlatformMeta[] = [
  { id: 'Instagram', shortLabel: 'Instagram', charLimit: 2200, limitLabel: 'Instagram (2,200)' },
  { id: 'LinkedIn', shortLabel: 'LinkedIn', charLimit: 3000, limitLabel: 'LinkedIn (3,000)' },
  { id: 'X (Twitter)', shortLabel: 'X (Twitter)', charLimit: 280, limitLabel: 'X (280)' },
  { id: 'TikTok', shortLabel: 'TikTok', charLimit: 2200, limitLabel: 'TikTok (2,200)' },
  { id: 'Facebook', shortLabel: 'Facebook', charLimit: 63206, limitLabel: 'Facebook' },
  { id: 'Pinterest', shortLabel: 'Pinterest', charLimit: 500, limitLabel: 'Pinterest (500)' },
  {
    id: 'General / SEO Alt-Text',
    shortLabel: 'SEO Alt-Text',
    charLimit: 125,
    limitLabel: 'Recommended Alt (125)',
  },
];

export const TONES: ToneOption[] = [
  'Casual',
  'Professional',
  'Witty / Funny',
  'Inspirational',
  'Aesthetic / Minimalist',
  'Engaging / Question-based',
];

export const LENGTHS: { id: LengthOption; label: string; hint: string }[] = [
  { id: 'Short', label: 'Short', hint: '1 sentence' },
  { id: 'Medium', label: 'Medium', hint: '2–3 sentences' },
  { id: 'Long', label: 'Long', hint: 'Storytelling' },
];

export interface ImageSelection {
  previewUrl: string;
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileName: string;
  fileSizeBytes: number;
  width?: number;
  height?: number;
}

export interface GeneratedCaption {
  id: string;
  angle: string;
  text: string;
  originalText: string;
}

export interface ToastMessage {
  id: string;
  type: 'error' | 'success' | 'info';
  title: string;
  description?: string;
}

export interface SamplePhoto {
  id: string;
  title: string;
  src: string;
  suggestedContext: string;
}

export const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: 'coffee',
    title: 'Artisan Coffee',
    src: '/src/assets/images/sample_artisan_coffee_1796640377950.jpg',
    suggestedContext: 'Launching my new coffee brand in Hyderabad',
  },
  {
    id: 'workspace',
    title: 'Studio Desk',
    src: '/src/assets/images/sample_minimal_workspace_1796640378836.jpg',
    suggestedContext: 'Morning architecture sprint and fresh floorplan sketches',
  },
  {
    id: 'coast',
    title: 'Coastal Sunset',
    src: '/src/assets/images/sample_coastal_golden_hour_1796640378758.jpg',
    suggestedContext: 'Golden hour walk along the rugged coastal cliffs',
  },
];
