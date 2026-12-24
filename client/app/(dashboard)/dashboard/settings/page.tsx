"use client";

import { Suspense, type ReactNode } from "react";
import { Database, RefreshCw, Server, Settings2 } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { SettingsTabs } from "@/components/settings/settings-tabs";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";
import { getHealth } from "@/lib/api";
import { useApi } from "@/lib/hooks/use-api";
import { cn } from "@/lib/utils";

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

      <Suspense fallback={<LoadingState label="Loading settings..." />}>
        <SettingsTabs />
      </Suspense>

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
