"use client";

import type { ReactNode } from "react";
import { Menu } from "@base-ui/react/menu";
import { MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * "..." menu at the end of a table row.
 *
 *   <ActionMenu label="Actions for Sara">
 *     <ActionMenuItem icon={<Power aria-hidden />} onSelect={activate}>Activate</ActionMenuItem>
 *     <ActionMenuSeparator />
 *     <ActionMenuItem tone="danger" icon={<Trash2 aria-hidden />} onSelect={remove}>Remove</ActionMenuItem>
 *   </ActionMenu>
 */
export function ActionMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={label}
        className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-popup-open:bg-muted data-popup-open:text-foreground"
      >
        <MoreHorizontal className="size-4" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
          <Menu.Popup className="min-w-48 origin-[var(--transform-origin)] rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg outline-none transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            {children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function ActionMenuItem({
  icon,
  tone = "default",
  onSelect,
  children,
}: {
  icon: ReactNode;
  tone?: "default" | "danger";
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <Menu.Item
      onClick={onSelect}
      className={cn(
        "flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 text-sm outline-none data-highlighted:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground",
        tone === "danger" && "text-destructive data-highlighted:bg-destructive/10 [&_svg]:text-destructive",
      )}
    >
      {icon} {children}
    </Menu.Item>
  );
}

export function ActionMenuSeparator() {
  return <Menu.Separator className="-mx-1 my-1 h-px bg-border" />;
}
