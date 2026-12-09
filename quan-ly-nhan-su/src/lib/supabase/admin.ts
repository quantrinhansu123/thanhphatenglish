import type { SupabaseClient } from "@supabase/supabase-js";

/** Service role access is intentionally disabled in mock mode. */
export function createAdminClient(): SupabaseClient {
  throw new Error("Chế độ mock đang bật; ứng dụng không kết nối cơ sở dữ liệu.");
}
