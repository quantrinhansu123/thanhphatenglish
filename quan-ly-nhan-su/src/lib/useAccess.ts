"use client";

import { useEffect, useState } from "react";
import type { PermissionAction, StoredSystemConfiguration } from "@/data/systemConfig";

type Loaded = { email?: string; metaName?: string; metaBirth?: string; config: Pick<StoredSystemConfiguration, "accounts" | "permissions"> };

export function initials(name: string) {
  const words = name.split("@")[0].trim().split(/\s+/).filter(Boolean);
  return (words.slice(-2).map((word) => word[0]).join("") || "TP").toLocaleUpperCase("vi");
}

/** Use an anonymous mock profile; no auth or configuration API calls. */
export function useAccess() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    setLoaded({ config: { accounts: [] } });
  }, []);

  const can = (_tabId: string, _action: PermissionAction) => loaded !== null;
  return { ready: loaded !== null, can, userName: "Người dùng thử nghiệm", email: "", birthDate: "" };
}
