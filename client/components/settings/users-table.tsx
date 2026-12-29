"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { AddUserDialog } from "@/components/settings/add-user-dialog";
import { actionCopy, runAction, UserActionsMenu, type UserAction } from "@/components/settings/user-actions";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Segmented } from "@/components/ui/segmented";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { usersApi, type User, type UserListQuery } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";

const PAGE_SIZE = 10;

type RoleFilter = "all" | "admin" | "operator";
type StateFilter = "all" | "active" | "deactivated";

const ROLE_OPTIONS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All roles" },
  { value: "admin", label: "Admins" },
  { value: "operator", label: "Operators" },
];

const STATE_OPTIONS: { value: StateFilter; label: string }[] = [
  { value: "all", label: "Any status" },
  { value: "active", label: "Active" },
  { value: "deactivated", label: "Deactivated" },
];

/**
 * Settings → Users: everyone who can sign in, with role and status filters,
 * and per-row actions behind a confirmation (admin only; never on your own row).
 */
export function UsersTable() {
  const { user: me } = useSession();
  const [role, setRole] = useState<RoleFilter>("all");
  const [state, setState] = useState<StateFilter>("all");
  const [page, setPage] = useState(1);

  const query: UserListQuery = {
    page,
    page_size: PAGE_SIZE,
    role: role === "all" ? undefined : role,
    is_active: state === "all" ? undefined : state === "active",
  };
  const users = useApi((signal) => usersApi.list(query, signal), [page, role, state]);

  const toast = useToast();
  // `pending` keeps the last action so the dialog text stays put while it closes.
  const [pending, setPending] = useState<{ action: UserAction; user: User } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const copy = pending ? actionCopy(pending.action, pending.user) : null;

  function choose(action: UserAction, user: User) {
    setPending({ action, user });
    setDialogOpen(true);
  }

  async function confirmAction() {
    if (!pending) return;
    try {
      await runAction(pending.action, pending.user);
    } catch (error) {
      users.reload(); // the user may have changed elsewhere; show the current list
      throw error; // ConfirmDialog shows the message and stays open
    }
    toast.success(actionCopy(pending.action, pending.user).done);
    // The row may leave this page (removed, or no longer matching a filter).
    const lastOnPage = users.data?.items.length === 1 && page > 1;
    if (lastOnPage) setPage(page - 1);
    else users.reload();
  }

  const filtered = role !== "all" || state !== "all";

  const columns: Column<User>[] = [
    {
      key: "name",
      header: "Name",
      cell: (user) => (
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-full border bg-muted text-[11px] font-medium text-muted-foreground"
            aria-hidden
          >
            {initials(user.first_name, user.last_name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">
              {user.first_name} {user.last_name}
              {user.id === me.id && <span className="ml-2 text-xs font-normal text-muted-foreground">(you)</span>}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
    { key: "role", header: "Role", cell: (user) => <StatusBadge value={user.role} /> },
    {
      key: "status",
      header: "Status",
      cell: (user) => <StatusBadge value={user.is_active ? "active" : "deactivated"} />,
    },
    {
      key: "joined",
      header: "Joined",
      className: "text-right",
      cell: (user) => <span className="tabular-nums text-muted-foreground">{formatDate(user.created_at)}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "w-12 px-2 text-right",
      cell: (user) =>
        user.id === me.id ? null : <UserActionsMenu user={user} onSelect={(action) => choose(action, user)} />,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Users</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Everyone who can sign in to this workspace
            {users.data ? ` · ${users.data.total} ${filtered ? "shown" : "in total"}` : ""}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Filter by role"
            value={role}
            onChange={(next) => {
              setRole(next);
              setPage(1);
            }}
            options={ROLE_OPTIONS}
          />
          <Segmented
            label="Filter by status"
            value={state}
            onChange={(next) => {
              setState(next);
              setPage(1);
            }}
            options={STATE_OPTIONS}
          />
          <Button size="lg" onClick={() => setAdding(true)}>
            <Plus aria-hidden /> Add user
          </Button>
        </div>
      </div>

      <DataTable
        caption="Users"
        columns={columns}
        page={users.data}
        rowKey={(user) => user.id}
        loading={users.loading}
        error={users.error}
        onRetry={users.reload}
        onPageChange={setPage}
        empty={
          filtered
            ? { title: "No users match", description: "Try another role or status." }
            : { title: "No users yet", description: "Add the first person with the button above." }
        }
      />

      <AddUserDialog open={adding} onOpenChange={setAdding} onAdded={users.reload} />

      <ConfirmDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={copy?.title ?? ""}
        description={copy?.description}
        confirmLabel={copy?.confirmLabel}
        tone={copy?.tone}
        onConfirm={confirmAction}
      />
    </div>
  );
}
