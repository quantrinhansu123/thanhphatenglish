import type { SupabaseClient } from "@supabase/supabase-js";

// Keep the optional integration disabled even when deployment secrets exist.
export const supabase: SupabaseClient | null = null;

export const STRUCTURE_BUCKET = "structure-images";
