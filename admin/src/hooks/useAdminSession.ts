"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/services/api";

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

export function useAdminSession(triggerKey?: string) {
  const [admin, setAdmin] = useState<AdminProfile | null>(null);

  useEffect(() => {
    adminFetch("/api/admin/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.admin) setAdmin(d.admin);
      })
      .catch(() => null);
  }, [triggerKey]);

  return admin;
}
