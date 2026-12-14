/**
 * Single abstraction for PDF & diagram asset URLs.
 * Currently backed by Supabase Storage public buckets;
 * set NEXT_PUBLIC_ASSETS_CDN_URL to swap to Cloudflare R2 without touching UI components.
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const CDN_URL = process.env.NEXT_PUBLIC_ASSETS_CDN_URL ?? '';

export type AssetBucket = 'papers-pdfs' | 'question-diagrams';

export function getPublicAssetUrl(bucket: AssetBucket, path: string | null | undefined): string | null {
  if (!path) return null;

  // Allow already-qualified URLs (e.g., external CDN or specimen links)
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  const normalizedPath = path.replace(/^\/+/, '');

  if (CDN_URL) {
    return `${CDN_URL.replace(/\/+$/, '')}/${bucket}/${normalizedPath}`;
  }

  if (!SUPABASE_URL) {
    return null;
  }

  return `${SUPABASE_URL.replace(/\/+$/, '')}/storage/v1/object/public/${bucket}/${normalizedPath}`;
}

export function getPaperDownloadUrl(
  path: string | null | undefined,
  filename?: string
): string | null {
  const baseUrl = getPublicAssetUrl('papers-pdfs', path);
  if (!baseUrl) return null;

  if (!filename) return `${baseUrl}?download=`;
  return `${baseUrl}?download=${encodeURIComponent(filename)}`;
}
