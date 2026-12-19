// All tunable limits live here. Override with environment variables; never hard-code elsewhere.
const num = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const LIMITS = {
  imageMaxBytes: num(process.env.NEXT_PUBLIC_IMAGE_MAX_MB, 5) * 1024 * 1024,
  videoMaxBytes: num(process.env.NEXT_PUBLIC_VIDEO_MAX_MB, 50) * 1024 * 1024,
  videoMaxSeconds: num(process.env.NEXT_PUBLIC_VIDEO_MAX_SECONDS, 180),
  imageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  videoTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
  imagesPerPost: 4,
  postBodyMax: 2000,
  commentBodyMax: 1000,
  messageBodyMax: 2000,
  pageSize: 20,
} as const;

export const publicEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};
