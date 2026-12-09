export function isSupabaseConfigured() {
  // The data provider is the in-memory mock client; credentials are never read.
  return true;
}

export function requireSupabaseConfig(): never {
  throw new Error("Chế độ mock đang bật; ứng dụng không kết nối cơ sở dữ liệu.");
}

const WELD_TYPE_CHECK_MESSAGE =
  "Database chưa nhận loại mối hàn mới (Chấp thuận / Tần suất). Chạy supabase/migration_20261011_loai_moi_han_chap_thuan_tan_suat.sql trên Supabase SQL Editor.";

function explainKnownError(message: string) {
  if (/lich_su_moi_han_loai_check|tong_moi_han_nam_loai_check/.test(message)) return WELD_TYPE_CHECK_MESSAGE;
  return message;
}

export function formatSupabaseError(error: unknown): string {
  if (error instanceof Error) return explainKnownError(error.message);
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return explainKnownError(message);
  }
  return "Không thể tải dữ liệu mock";
}
