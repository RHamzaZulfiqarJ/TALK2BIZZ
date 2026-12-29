"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, Eye, FilePlus2, Plus, Power, PowerOff } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { AgentConfigFormDialog } from "@/components/settings/agent-config-form";
import { ActionMenu, ActionMenuItem, ActionMenuSeparator } from "@/components/ui/action-menu";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type Column } from "@/components/ui/data-table";
import { FormDialog, FormDialogBody } from "@/components/ui/form-dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { agentConfigsApi, type AgentConfig } from "@/lib/api";
import { formatDate, formatPercent, formatPkrRange } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";

const PAGE_SIZE = 50;

const COMPARED: [keyof AgentConfig, string][] = [
  ["persona_name", "agent name"],
  ["organisation_name", "organisation"],
  ["offering_summary", "offer"],
  ["disclosure_text", "opening notice"],
  ["min_price_pkr", "minimum price"],
  ["max_price_pkr", "maximum price"],
  ["max_discount_pct", "discount"],
  ["script_goals", "call goals"],
];

/** "Offer, maximum price": what differs from the version before it. */
function changesFrom(config: AgentConfig, previous: AgentConfig | undefined): string {
  if (config.version === 1) return "First version";
  if (!previous) return "See the next page";
  const text = COMPARED.filter(([field]) => config[field] !== previous[field])
    .map(([, label]) => label)
    .join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

type OpenDialog = "details" | "form" | "activation" | null;

/** Settings → Agent configs → one config: every version, newest first. Admins can add versions and switch them on or off. */
export function AgentConfigVersions({ config, onBack }: { config: AgentConfig; onBack: () => void }) {
  const { user } = useSession();
  const isAdmin = user.role === "admin";
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [target, setTarget] = useState(config);
  const versions = useApi(
    (signal) => agentConfigsApi.list({ name: config.name, all_versions: true, page, page_size: PAGE_SIZE }, signal),
    [config.name, page],
  );

  const items = versions.data?.items ?? [];
  const latest = page === 1 && items.length > 0 ? items[0] : config;

  function show(next: OpenDialog, version: AgentConfig) {
    setTarget(version);
    setDialog(next);
  }
  const setOpen = (open: boolean) => !open && setDialog(null);

  async function switchActive() {
    const active = !target.is_active;
    try {
      await agentConfigsApi.setActive(target.id, active);
      toast.success(`Version ${target.version} is now ${active ? "active" : "inactive"}.`);
    } finally {
      versions.reload();
    }
  }

  const columns: Column<AgentConfig>[] = [
    {
      key: "version",
      header: "Version",
      cell: (version) => (
        <button
          type="button"
          onClick={() => show("details", version)}
          aria-label={`View version ${version.version}`}
          className="whitespace-nowrap font-mono text-xs underline-offset-4 hover:underline"
        >
          v{version.version}
          {version.version === latest.version && (
            <span className="ml-2 font-sans text-muted-foreground">Latest</span>
          )}
        </button>
      ),
    },
    {
      key: "changes",
      header: "What changed",
      cell: (version) => (
        <span className="text-muted-foreground">{changesFrom(version, items[items.indexOf(version) + 1])}</span>
      ),
    },
    {
      key: "price",
      header: "Price range",
      cell: (version) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatPkrRange(version.min_price_pkr, version.max_price_pkr)}
        </span>
      ),
    },
    { key: "status", header: "Status", cell: (version) => <ActiveBadge config={version} /> },
    {
      key: "created",
      header: "Created",
      className: "text-right",
      cell: (version) => (
        <span className="whitespace-nowrap tabular-nums text-muted-foreground">{formatDate(version.created_at)}</span>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "w-12 px-2 text-right",
      cell: (version) => (
        <ActionMenu label={`Actions for version ${version.version}`}>
          <ActionMenuItem icon={<Eye aria-hidden />} onSelect={() => show("details", version)}>
            View details
          </ActionMenuItem>
          {isAdmin && (
            <>
              <ActionMenuItem icon={<FilePlus2 aria-hidden />} onSelect={() => show("form", version)}>
                New version from this
              </ActionMenuItem>
              <ActionMenuSeparator />
              <ActionMenuItem
                icon={version.is_active ? <PowerOff aria-hidden /> : <Power aria-hidden />}
                onSelect={() => show("activation", version)}
              >
                {version.is_active ? "Deactivate" : "Activate"}
              </ActionMenuItem>
            </>
          )}
        </ActionMenu>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <button
        type="button"
        autoFocus
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> All agent configs
      </button>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="break-words text-sm font-semibold tracking-tight">{config.name}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Every version, newest first. Versions are never edited, so past calls keep the exact text they used.
          </p>
        </div>
        {isAdmin && (
          <Button size="lg" className="self-start" disabled={!versions.data} onClick={() => show("form", latest)}>
            <Plus aria-hidden /> New version
          </Button>
        )}
      </div>

      <DataTable
        caption={`Versions of ${config.name}`}
        columns={columns}
        page={versions.data}
        rowKey={(version) => version.id}
        loading={versions.loading}
        error={versions.error}
        onRetry={versions.reload}
        onPageChange={setPage}
        empty={{ title: "No versions found" }}
      />

      <VersionDetails config={target} open={dialog === "details"} onOpenChange={setOpen} />

      <AgentConfigFormDialog
        base={target}
        open={dialog === "form"}
        onOpenChange={setOpen}
        onSaved={() => {
          setPage(1);
          versions.reload();
        }}
      />

      <ConfirmDialog
        open={dialog === "activation"}
        onOpenChange={setOpen}
        title={`${target.is_active ? "Deactivate" : "Activate"} version ${target.version}?`}
        description={
          target.is_active
            ? "It can no longer be chosen for calls. You can activate it again at any time."
            : "It can be chosen for calls again. Other versions do not change."
        }
        confirmLabel={target.is_active ? "Deactivate" : "Activate"}
        tone={target.is_active ? "danger" : "default"}
        onConfirm={switchActive}
      />
    </div>
  );
}

export function ActiveBadge({ config }: { config: AgentConfig }) {
  return config.is_active ? <StatusBadge value="active" /> : <StatusBadge value="deactivated" label="Inactive" />;
}

function VersionDetails({
  config,
  open,
  onOpenChange,
}: {
  config: AgentConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      closeOnOutsideClick
      title={`${config.name}, version ${config.version}`}
      description={`Created ${formatDate(config.created_at)}`}
    >
      <FormDialogBody>
        <Detail label="Agent name">{config.persona_name}</Detail>
        <Detail label="Organisation">{config.organisation_name}</Detail>
        <Detail label="Price range">{formatPkrRange(config.min_price_pkr, config.max_price_pkr)}</Detail>
        <Detail label="Maximum discount">
          {config.max_discount_pct > 0 ? formatPercent(config.max_discount_pct) : "None"}
        </Detail>
        <Detail label="Offer" wide>
          {config.offering_summary}
        </Detail>
        <Detail label="Opening notice" wide>
          {config.disclosure_text}
        </Detail>
        <Detail label="Call goals" wide>
          {config.script_goals ?? "None"}
        </Detail>
        <Detail label="Status">
          <ActiveBadge config={config} />
        </Detail>
      </FormDialogBody>
    </FormDialog>
  );
}

function Detail({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">{children}</div>
    </div>
  );
}
