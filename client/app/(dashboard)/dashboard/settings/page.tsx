"use client";

import { Database, Server, Settings2 } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";
import { getHealth } from "@/lib/api";
import { useApi } from "@/lib/hooks/use-api";

const UPCOMING = [
  { title: "Users", module: "M2 Auth & users", text: "Manage accounts, roles and deactivation." },
  { title: "Agent configs", module: "M3 Agent configs", text: "Persona, offer, price range, discount limit and AI notice." },
  { title: "Compliance", module: "M13 Compliance & retention", text: "Do-not-contact list and data retention." },
];

export default function SettingsPage() {
  const { user } = useSession();
  const health = useApi((signal) => getHealth(signal), []);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E8DCD1] bg-white p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#443832]">System status</h2>
            <p className="mt-1 text-sm text-[#79685D]">Whether the API server can reach its database.</p>
          </div>
          <button
            type="button"
            onClick={health.reload}
            disabled={health.loading}
            className="rounded-xl border border-[#E8DCD1] px-4 py-2 text-sm font-medium text-[#443832] transition hover:bg-[#F1E6DC] disabled:opacity-50"
          >
            Check again
          </button>
        </div>

        {health.loading && !health.data && !health.error ? (
          <LoadingState label="Checking..." className="py-6" />
        ) : health.error && health.error.status !== 503 ? (
          <ErrorState message={health.error.message} onRetry={health.reload} className="py-6" />
        ) : (
          <dl className="grid gap-4 sm:grid-cols-3">
            <StatusItem icon={<Server size={16} />} label="API" value="ok" />
            <StatusItem
              icon={<Database size={16} />}
              label="Database"
              value={health.error?.status === 503 ? "unreachable" : health.data?.database ?? "unknown"}
            />
            <StatusItem icon={<Settings2 size={16} />} label="Environment" value={health.data?.environment ?? "unknown"} plain />
          </dl>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {UPCOMING.map((item) => (
          <div key={item.title} className="rounded-2xl border border-[#E8DCD1] bg-white">
            <EmptyState
              title={item.title}
              description={`${item.text} Built in module ${item.module}.`}
            />
          </div>
        ))}
      </section>

      <p className="text-xs text-[#79685D]">
        Signed in as {user.email} ({user.role}).
      </p>
    </div>
  );
}

function StatusItem({ icon, label, value, plain }: { icon: React.ReactNode; label: string; value: string; plain?: boolean }) {
  const tone = value === "ok" ? "completed" : value === "unreachable" ? "failed" : "unclear";
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#F1E6DC] bg-[#FAF8F5] px-4 py-3">
      <span className="text-[#8B624B]" aria-hidden>{icon}</span>
      <dt className="text-sm font-medium text-[#443832]">{label}</dt>
      <dd className="ml-auto">
        {plain ? (
          <span className="text-sm text-[#79685D]">{value}</span>
        ) : (
          <StatusBadge value={tone} label={value === "ok" ? "OK" : value === "unreachable" ? "Unreachable" : "Unknown"} />
        )}
      </dd>
    </div>
  );
}
