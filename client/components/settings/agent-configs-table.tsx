"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { AgentConfigFormDialog } from "@/components/settings/agent-config-form";
import { ActiveBadge, AgentConfigVersions } from "@/components/settings/agent-config-versions";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { agentConfigsApi, type AgentConfig } from "@/lib/api";
import { formatDate, formatPercent, formatPkrRange } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";

const PAGE_SIZE = 10;

const columns = (onOpen: (config: AgentConfig) => void): Column<AgentConfig>[] => [
  {
    key: "name",
    header: "Name",
    cell: (config) => (
      <div className="max-w-64 min-w-0">
        <button
          type="button"
          title={config.name}
          onClick={() => onOpen(config)}
          className="block max-w-full truncate font-medium underline-offset-4 hover:underline"
        >
          {config.name}
        </button>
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
    cell: (config) => <ActiveBadge config={config} />,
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

/** Settings → Agent configs: the latest version of each config. Opening one shows its versions. Everyone can read; admins can change. */
export function AgentConfigsTable() {
  const { user } = useSession();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [opened, setOpened] = useState<AgentConfig | null>(null);
  const configs = useApi((signal) => agentConfigsApi.list({ page, page_size: PAGE_SIZE }, signal), [page]);

  if (opened) {
    return (
      <AgentConfigVersions
        config={opened}
        onBack={() => {
          setOpened(null);
          configs.reload();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Agent configs</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            The persona, offer and price limits used for calls. Each row is the latest version; open one to see its history.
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
        columns={columns(setOpened)}
        page={configs.data}
        rowKey={(config) => config.id}
        loading={configs.loading}
        error={configs.error}
        onRetry={configs.reload}
        onRowClick={setOpened}
        onPageChange={setPage}
        empty={{ title: "No agent configs yet", description: "Calls need a config before they can be approved." }}
      />

      <AgentConfigFormDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={() => {
          setPage(1);
          configs.reload();
        }}
      />
    </div>
  );
}
