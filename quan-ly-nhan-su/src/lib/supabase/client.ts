import type { SupabaseClient } from "@supabase/supabase-js";

/** Browser database access is intentionally disabled in mock mode. */
export function createClient(): SupabaseClient {
  throw new Error("Chế độ mock đang bật; ứng dụng không kết nối cơ sở dữ liệu.");
}
