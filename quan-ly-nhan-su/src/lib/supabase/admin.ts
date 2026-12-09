import type { SupabaseClient } from "@supabase/supabase-js";
import { createMockSupabaseClient } from "@/lib/supabase/mock";

/** Route handlers use the same in-memory demo data, with no service key. */
export function createAdminClient(): SupabaseClient {
  return createMockSupabaseClient() as unknown as SupabaseClient;
}