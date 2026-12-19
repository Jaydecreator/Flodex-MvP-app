import { createBrowserClient } from '@supabase/ssr';
import { publicEnv } from '@/lib/config';

export function createClient() {
  return createBrowserClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey);
}
