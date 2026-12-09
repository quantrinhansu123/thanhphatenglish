import "server-only";
import type { User } from "@supabase/supabase-js";

/** Authentication and permission checks are disabled in mock mode. */
export async function requireAuthenticatedUser(): Promise<{ denied: null; user: User | null }> {
  return { denied: null, user: null };
}

export async function requireAccess(_tabId: string | null, _action: "view" | "edit" | "delete" = "view") {
  return null;
}
