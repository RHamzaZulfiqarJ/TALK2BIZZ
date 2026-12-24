"use client";

import { useState } from "react";

import { useSession } from "@/components/auth/SessionProvider";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Segmented } from "@/components/ui/segmented";
import { StatusBadge } from "@/components/ui/status-badge";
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

/** Settings → Users: everyone who can sign in, with role and status filters (admin only). */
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
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Users</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Everyone who can sign in to this workspace
            {users.data ? ` · ${users.data.total} ${filtered ? "shown" : "in total"}` : ""}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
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
            : { title: "No users yet", description: "People appear here once they register." }
        }
      />
    </div>
  );
}
