import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

// ─── Env Validation ───────────────────────────────────────────────────────────
const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url('VITE_SUPABASE_URL must be a valid URL'),
  VITE_SUPABASE_ANON_KEY: z.string().min(10, 'VITE_SUPABASE_ANON_KEY is required'),
});

const parsed = envSchema.safeParse({
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
});

if (!parsed.success) {
  throw new Error(
    `Missing or invalid environment variables:\n${parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n')}\n\nSalin .env.example ke .env dan isi dengan kredensial Supabase kamu.`
  );
}

/**
 * Supabase client instance.
 * Database types are defined in src/types/database.ts for reference.
 */
export const supabase = createClient(
  parsed.data.VITE_SUPABASE_URL,
  parsed.data.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
