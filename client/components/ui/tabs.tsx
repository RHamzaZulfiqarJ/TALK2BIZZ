"use client";

import type { ComponentProps } from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";

import { cn } from "@/lib/utils";

/**
 * Underlined section tabs for switching between parts of one page.
 * (For filtering a list, use `Segmented` instead.)
 *
 *   <Tabs value={tab} onValueChange={setTab}>
 *     <TabsList label="Settings sections">
 *       <TabsTab value="users">Users</TabsTab>
 *     </TabsList>
 *     <TabsPanel value="users">...</TabsPanel>
 *   </Tabs>
 *
 * Arrow keys move between tabs; Base UI wires up the ARIA roles.
 */
export function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root className={cn("flex flex-col gap-6", className)} {...props} />;
}

export function TabsList({
  label,
  className,
  children,
  ...props
}: ComponentProps<typeof TabsPrimitive.List> & { label: string }) {
  return (
    <TabsPrimitive.List
      aria-label={label}
      className={cn("relative flex items-center gap-1 overflow-x-auto border-b", className)}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator className="absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-foreground transition-[left,width] duration-200 ease-out motion-reduce:transition-none" />
    </TabsPrimitive.List>
  );
}

export function TabsTab({ className, ...props }: ComponentProps<typeof TabsPrimitive.Tab>) {
  return (
    <TabsPrimitive.Tab
      className={cn(
        "relative -mb-px inline-flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm whitespace-nowrap text-muted-foreground outline-none transition-colors",
        "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 data-active:font-medium data-active:text-foreground",
        "data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

export function TabsPanel({ className, ...props }: ComponentProps<typeof TabsPrimitive.Panel>) {
  return <TabsPrimitive.Panel className={cn("outline-none animate-fade-in", className)} {...props} />;
}
