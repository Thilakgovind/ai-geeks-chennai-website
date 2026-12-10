"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "@/lib/client-session";

export function AuthProvider({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
