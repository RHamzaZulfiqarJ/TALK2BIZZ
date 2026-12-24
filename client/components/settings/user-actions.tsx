"use client";

import { Menu } from "@base-ui/react/menu";
import { MoreHorizontal, Power, PowerOff, Shield, ShieldOff, Trash2 } from "lucide-react";

import { usersApi, type User } from "@/lib/api";
import { cn } from "@/lib/utils";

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

const itemClass =
  "flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 text-sm outline-none data-highlighted:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground";

/** "..." menu at the end of a user row. Not shown on your own row. */
export function UserActionsMenu({ user, onSelect }: { user: User; onSelect: (action: UserAction) => void }) {
  const name = `${user.first_name} ${user.last_name}`;
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={`Actions for ${name}`}
        className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-popup-open:bg-muted data-popup-open:text-foreground"
      >
        <MoreHorizontal className="size-4" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
          <Menu.Popup className="w-48 origin-[var(--transform-origin)] rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg outline-none transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            {user.role === "admin" ? (
              <Menu.Item className={itemClass} onClick={() => onSelect("make_operator")}>
                <ShieldOff aria-hidden /> Make operator
              </Menu.Item>
            ) : (
              <Menu.Item className={itemClass} onClick={() => onSelect("make_admin")}>
                <Shield aria-hidden /> Make admin
              </Menu.Item>
            )}
            {user.is_active ? (
              <Menu.Item className={itemClass} onClick={() => onSelect("deactivate")}>
                <PowerOff aria-hidden /> Deactivate
              </Menu.Item>
            ) : (
              <Menu.Item className={itemClass} onClick={() => onSelect("reactivate")}>
                <Power aria-hidden /> Reactivate
              </Menu.Item>
            )}
            <Menu.Separator className="-mx-1 my-1 h-px bg-border" />
            <Menu.Item
              className={cn(itemClass, "text-destructive data-highlighted:bg-destructive/10 [&_svg]:text-destructive")}
              onClick={() => onSelect("remove")}
            >
              <Trash2 aria-hidden /> Remove user
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
