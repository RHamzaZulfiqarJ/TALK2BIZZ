"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { CreateAgentConfigDialog } from "@/components/settings/agent-config-form";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { agentConfigsApi, type AgentConfig } from "@/lib/api";
import { formatDate, formatPercent, formatPkrRange } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";

const PAGE_SIZE = 10;

const COLUMNS: Column<AgentConfig>[] = [
  {
    key: "name",
    header: "Name",
    cell: (config) => (
      <div className="max-w-64 min-w-0">
        <p className="truncate font-medium" title={config.name}>
          {config.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {config.persona_name} at {config.organisation_name}
        </p>
      </div>
    ),
  },
  {
    key: "version",
    header: "Version",
    cell: (config) => <span className="font-mono text-xs text-muted-foreground">v{config.version}</span>,
  },
  {
    key: "price",
    header: "Price range",
    cell: (config) => (
      <span className="whitespace-nowrap tabular-nums">{formatPkrRange(config.min_price_pkr, config.max_price_pkr)}</span>
    ),
  },
  {
    key: "discount",
    header: "Max discount",
    cell: (config) =>
      config.max_discount_pct > 0 ? (
        <span className="tabular-nums">{formatPercent(config.max_discount_pct)}</span>
      ) : (
        <span className="text-muted-foreground">None</span>
      ),
  },
  {
    key: "status",
    header: "Status",
    cell: (config) =>
      config.is_active ? <StatusBadge value="active" /> : <StatusBadge value="deactivated" label="Inactive" />,
  },
  {
    key: "created",
    header: "Created",
    className: "text-right",
    cell: (config) => (
      <span className="whitespace-nowrap tabular-nums text-muted-foreground">{formatDate(config.created_at)}</span>
    ),
  },
];

/** Settings → Agent configs: the latest version of each config. Everyone can read it; admins can add one. */
export function AgentConfigsTable() {
  const { user } = useSession();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const configs = useApi((signal) => agentConfigsApi.list({ page, page_size: PAGE_SIZE }, signal), [page]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Agent configs</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            The persona, offer and price limits used for calls. Each row is the latest version.
          </p>
        </div>
        {user.role === "admin" && (
          <Button size="lg" className="self-start" onClick={() => setCreating(true)}>
            <Plus aria-hidden /> New config
          </Button>
        )}
      </div>

      <DataTable
        caption="Agent configs"
        columns={COLUMNS}
        page={configs.data}
        rowKey={(config) => config.id}
        loading={configs.loading}
        error={configs.error}
        onRetry={configs.reload}
        onPageChange={setPage}
        empty={{ title: "No agent configs yet", description: "Calls need a config before they can be approved." }}
      />

      <CreateAgentConfigDialog
        open={creating}
        onOpenChange={setCreating}
        onCreated={() => {
          setPage(1);
          configs.reload();
        }}
      />
    </div>
  );
}
