import type { SupabaseClient } from "@supabase/supabase-js";
import { createMockSupabaseClient } from "@/lib/supabase/mock";

/** In-memory demo client; it never creates a network connection. */
export function createClient(): SupabaseClient {
  return createMockSupabaseClient() as unknown as SupabaseClient;
}