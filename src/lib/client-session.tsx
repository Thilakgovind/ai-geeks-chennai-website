"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ClientSessionData = {
  user?: {
    uid: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
} | null;

type SessionStatus = "loading" | "authenticated" | "unauthenticated";

type SessionContextValue = {
  data: ClientSessionData;
  status: SessionStatus;
  refresh: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue>({
  data: null,
  status: "loading",
  refresh: async () => {},
});

const listeners = new Set<() => void>();

export function notifySessionChanged() {
  listeners.forEach((fn) => fn());
}

export function SessionProvider({
  children,
  session: forcedSession,
}: {
  children: React.ReactNode;
  session?: ClientSessionData;
  refetchOnWindowFocus?: boolean;
  refetchWhenOffline?: boolean;
}) {
  const [data, setData] = useState<ClientSessionData>(forcedSession ?? null);
  const [status, setStatus] = useState<SessionStatus>(
    forcedSession === null ? "unauthenticated" : "loading",
  );

  const refresh = useCallback(async () => {
    if (forcedSession === null) {
      setData(null);
      setStatus("unauthenticated");
      return;
    }
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) throw new Error("session fetch failed");
      const json = (await res.json()) as ClientSessionData & { user?: { uid?: string } };
      if (json?.user?.uid) {
        setData(json);
        setStatus("authenticated");
      } else {
        setData(null);
        setStatus("unauthenticated");
      }
    } catch {
      setData(null);
      setStatus("unauthenticated");
    }
  }, [forcedSession]);

  useEffect(() => {
    void refresh();
    const onChange = () => void refresh();
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, [refresh]);

  return (
    <SessionContext.Provider value={{ data, status, refresh }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}

export async function signIn(
  _provider?: string,
  options?: { callbackUrl?: string; email?: string; name?: string; role?: "builder" | "organiser" },
) {
  await fetch("/api/auth/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      action: "signin",
      email: options?.email,
      name: options?.name,
      role: options?.role ?? "builder",
    }),
  });
  notifySessionChanged();
  if (options?.callbackUrl && typeof window !== "undefined") {
    window.location.assign(options.callbackUrl);
  }
}

export async function signOut(options?: { callbackUrl?: string }) {
  await fetch("/api/auth/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action: "signout" }),
  });
  notifySessionChanged();
  if (options?.callbackUrl && typeof window !== "undefined") {
    window.location.assign(options.callbackUrl);
  }
}
