import { createClient } from '@supabase/supabase-js';

/**
 * Cookie-free public Supabase client for read-only curriculum, papers, and questions.
 * Keeps public pages prerenderable and cache-friendly under Next.js 16 Cache Components.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in environment.'
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false },
  });
}
