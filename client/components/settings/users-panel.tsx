"use client";

import { ShieldAlert } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { UsersTable } from "@/components/settings/users-table";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";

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

  return <UsersTable />;
}
