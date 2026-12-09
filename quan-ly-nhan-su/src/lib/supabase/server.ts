import type { SupabaseClient } from "@supabase/supabase-js";

/** Supabase is intentionally disabled in mock mode. */
export async function createClient(): Promise<SupabaseClient> {
  throw new Error("Chế độ mock đang bật; ứng dụng không kết nối cơ sở dữ liệu.");
}
