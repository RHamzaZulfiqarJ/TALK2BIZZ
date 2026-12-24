"use client";

import { ShieldAlert, Users } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { usersApi } from "@/lib/api";
import { useApi } from "@/lib/hooks/use-api";

/** Settings → Users. Admin only: operators see why the list is hidden. */
export function UsersPanel() {
  const { user } = useSession();

  if (user.role !== "admin") {
    return (
      <Card>
        <EmptyState
          icon={<ShieldAlert className="size-[18px]" aria-hidden />}
          title="Only admins can manage users"
          description="Ask an admin in your workspace if your role or access needs to change."
        />
      </Card>
    );
  }

  return <AdminUsersPanel />;
}

function AdminUsersPanel() {
  // Only the total for now; the full table replaces this in M2.5.
  const users = useApi((signal) => usersApi.list({ page_size: 1 }, signal), []);

  return (
    <Card>
      <CardHeader title="Users" description="Everyone who can sign in to this workspace." />
      <CardContent>
        {users.error ? (
          <ErrorState message={users.error.message} onRetry={users.reload} className="py-6" />
        ) : users.loading && !users.data ? (
          <LoadingState label="Loading users..." className="py-6" />
        ) : (
          <EmptyState
            icon={<Users className="size-[18px]" aria-hidden />}
            title={`${users.data?.total ?? 0} ${users.data?.total === 1 ? "user" : "users"} in this workspace`}
            description="The user table, with roles and actions, arrives in the next step (M2.5)."
            className="py-6"
          />
        )}
      </CardContent>
    </Card>
  );
}
