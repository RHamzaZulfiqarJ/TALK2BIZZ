"use client";

import type { ReactNode } from "react";
import { Database, RefreshCw, Server, Settings2, ShieldCheck, SlidersHorizontal, Users } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";
import { getHealth } from "@/lib/api";
import { useApi } from "@/lib/hooks/use-api";
import { cn } from "@/lib/utils";

const UPCOMING = [
  { title: "Users", module: "M2", text: "Accounts, roles and deactivation.", icon: <Users /> },
  { title: "Agent settings", module: "M3", text: "Persona, offer, price range, discount limit and opening notice.", icon: <SlidersHorizontal /> },
  { title: "Compliance", module: "M13", text: "Do-not-call list and how long call data is kept.", icon: <ShieldCheck /> },
];

export default function SettingsPage() {
  const { user } = useSession();
  const health = useApi((signal) => getHealth(signal), []);
  const databaseDown = health.error?.status === 503;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="System status"
          description="Whether the server can reach its database."
          action={
            <Button variant="outline" size="lg" onClick={health.reload} disabled={health.loading}>
              <RefreshCw className={cn(health.loading && "animate-spin")} /> Check again
            </Button>
          }
        />
        <CardContent>
          {health.loading && !health.data && !health.error ? (
            <LoadingState label="Checking..." className="py-6" />
          ) : health.error && !databaseDown ? (
            <ErrorState message={health.error.message} onRetry={health.reload} className="py-6" />
          ) : (
            <dl className="grid gap-3 sm:grid-cols-3">
              <StatusRow icon={<Server />} label="API">
                <StatusBadge value="completed" label="Online" />
              </StatusRow>
              <StatusRow icon={<Database />} label="Database">
                {databaseDown ? (
                  <StatusBadge value="failed" label="Unreachable" />
                ) : health.data?.database === "ok" ? (
                  <StatusBadge value="completed" label="Connected" />
                ) : (
                  <StatusBadge value="unknown" label="Unknown" />
                )}
              </StatusRow>
              <StatusRow icon={<Settings2 />} label="Environment">
                <span className="font-mono text-xs text-muted-foreground">{health.data?.environment ?? "unknown"}</span>
              </StatusRow>
            </dl>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Appearance" description="Light, dark, or follow your system setting." action={<ThemeToggle />} />
      </Card>

      <section className="grid gap-4 md:grid-cols-3">
        {UPCOMING.map((item) => (
          <Card key={item.title} className="p-5">
            <div className="flex items-center justify-between">
              <span className="flex size-8 items-center justify-center rounded-md border text-muted-foreground [&_svg]:size-4" aria-hidden>
                {item.icon}
              </span>
              <span className="rounded-full border px-2 py-0.5 font-mono text-[11px] text-muted-foreground">{item.module}</span>
            </div>
            <p className="mt-4 text-sm font-medium">{item.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
            <p className="mt-4 text-xs text-muted-foreground">Coming in module {item.module}.</p>
          </Card>
        ))}
      </section>

      <p className="text-xs text-muted-foreground">
        Signed in as <span className="font-medium text-foreground">{user.email}</span> ({user.role}).
      </p>
    </div>
  );
}

function StatusRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border px-4 py-3">
      <span className="text-muted-foreground [&_svg]:size-4" aria-hidden>
        {icon}
      </span>
      <dt className="text-sm font-medium">{label}</dt>
      <dd className="ml-auto">{children}</dd>
    </div>
  );
}
