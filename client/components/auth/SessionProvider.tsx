"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { LogoMark } from "@/components/brand/logo";
import { authApi, type User } from "@/lib/api";

interface SessionContextValue {
  user: User;
  isAdmin: boolean;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Guards everything inside it: checks the session with GET /api/auth/me and
 * sends the visitor to /login if they are not signed in.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    authApi.getMe(controller.signal).then(setUser, () => {
      if (!controller.signal.aborted) router.replace("/login");
    });

    return () => controller.abort();
  }, [router]);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }, [router]);

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background text-sm text-muted-foreground">
        <LogoMark className="size-8 animate-pulse" />
        Loading your workspace...
      </div>
    );
  }

  return (
    <SessionContext.Provider value={{ user, isAdmin: user.role === "admin", signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used inside <SessionProvider>");
  }
  return context;
}
