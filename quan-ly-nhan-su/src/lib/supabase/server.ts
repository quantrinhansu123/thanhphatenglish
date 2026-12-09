import type { SupabaseClient } from "@supabase/supabase-js";
import { createMockSupabaseClient } from "@/lib/supabase/mock";

/** Server components use the in-memory mock client. */
export async function createClient(): Promise<SupabaseClient> {
  return createMockSupabaseClient() as unknown as SupabaseClient;
}