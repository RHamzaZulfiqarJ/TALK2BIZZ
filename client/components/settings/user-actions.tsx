"use client";

import { Power, PowerOff, Shield, ShieldOff, Trash2 } from "lucide-react";

import { ActionMenu, ActionMenuItem, ActionMenuSeparator } from "@/components/ui/action-menu";
import { usersApi, type User } from "@/lib/api";

export type UserAction = "make_admin" | "make_operator" | "deactivate" | "reactivate" | "remove";

interface ActionCopy {
  title: string;
  description: string;
  confirmLabel: string;
  tone: "default" | "danger";
  /** Toast shown when it worked. */
  done: string;
}

/** Wording for the confirmation dialog and the result toast of each action. */
export function actionCopy(action: UserAction, user: User): ActionCopy {
  const name = `${user.first_name} ${user.last_name}`;
  switch (action) {
    case "make_admin":
      return {
        title: `Make ${name} an admin?`,
        description: "Admins can manage users and every workspace setting.",
        confirmLabel: "Make admin",
        tone: "default",
        done: `${name} is now an admin.`,
      };
    case "make_operator":
      return {
        title: `Make ${name} an operator?`,
        description: "They keep their account but can no longer manage users or settings.",
        confirmLabel: "Make operator",
        tone: "default",
        done: `${name} is now an operator.`,
      };
    case "deactivate":
      return {
        title: `Deactivate ${name}?`,
        description:
          "They are signed out at once and cannot sign in until an admin reactivates them. Nothing they created is deleted.",
        confirmLabel: "Deactivate",
        tone: "danger",
        done: `${name} was deactivated and signed out.`,
      };
    case "reactivate":
      return {
        title: `Reactivate ${name}?`,
        description: "They can sign in again with their existing password.",
        confirmLabel: "Reactivate",
        tone: "default",
        done: `${name} can sign in again.`,
      };
    case "remove":
      return {
        title: `Remove ${name}?`,
        description:
          "They are signed out and disappear from this list. Their records stay for history, and their email cannot be used for a new account. This cannot be undone from the app.",
        confirmLabel: "Remove user",
        tone: "danger",
        done: `${name} was removed.`,
      };
  }
}

/** Calls the API for an action. Errors (e.g. 409 "At least one active admin is required.") are thrown. */
export function runAction(action: UserAction, user: User) {
  switch (action) {
    case "make_admin":
      return usersApi.update(user.id, { role: "admin" });
    case "make_operator":
      return usersApi.update(user.id, { role: "operator" });
    case "deactivate":
      return usersApi.update(user.id, { is_active: false });
    case "reactivate":
      return usersApi.update(user.id, { is_active: true });
    case "remove":
      return usersApi.remove(user.id);
  }
}

/** "..." menu at the end of a user row. Not shown on your own row. */
export function UserActionsMenu({ user, onSelect }: { user: User; onSelect: (action: UserAction) => void }) {
  return (
    <ActionMenu label={`Actions for ${user.first_name} ${user.last_name}`}>
      {user.role === "admin" ? (
        <ActionMenuItem icon={<ShieldOff aria-hidden />} onSelect={() => onSelect("make_operator")}>
          Make operator
        </ActionMenuItem>
      ) : (
        <ActionMenuItem icon={<Shield aria-hidden />} onSelect={() => onSelect("make_admin")}>
          Make admin
        </ActionMenuItem>
      )}
      {user.is_active ? (
        <ActionMenuItem icon={<PowerOff aria-hidden />} onSelect={() => onSelect("deactivate")}>
          Deactivate
        </ActionMenuItem>
      ) : (
        <ActionMenuItem icon={<Power aria-hidden />} onSelect={() => onSelect("reactivate")}>
          Reactivate
        </ActionMenuItem>
      )}
      <ActionMenuSeparator />
      <ActionMenuItem tone="danger" icon={<Trash2 aria-hidden />} onSelect={() => onSelect("remove")}>
        Remove user
      </ActionMenuItem>
    </ActionMenu>
  );
}
