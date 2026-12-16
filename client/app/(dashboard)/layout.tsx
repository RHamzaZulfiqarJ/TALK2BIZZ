"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import {
  CalendarDays,
  ClipboardList,
  LayoutGrid,
  LogOut,
  Menu as MenuIcon,
  PhoneCall,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import { LogoMark } from "@/components/brand/logo";
import { SessionProvider, useSession } from "@/components/auth/SessionProvider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { name: "Overview", href: "/dashboard", icon: LayoutGrid, description: "Where every lead and call stands today." },
    ],
  },
  {
    label: "Pipeline",
    items: [
      { name: "Discover", href: "/dashboard/discover", icon: Search, description: "Search for businesses by type and area." },
      { name: "Leads", href: "/dashboard/leads", icon: Users, description: "Review, shortlist and manage businesses." },
      { name: "Approvals", href: "/dashboard/approvals", icon: ShieldCheck, description: "Approve or reject calls before they are made." },
    ],
  },
  {
    label: "Calls",
    items: [
      { name: "Calling", href: "/dashboard/calling", icon: PhoneCall, description: "Run approved calls and take over when needed." },
      { name: "Call records", href: "/dashboard/calls", icon: ClipboardList, description: "Outcomes, summaries and transcripts of past calls." },
    ],
  },
  {
    label: "Manage",
    items: [
      { name: "Schedule", href: "/dashboard/schedule", icon: CalendarDays, description: "Callbacks, follow-up tasks and meetings." },
      { name: "Settings", href: "/dashboard/settings", icon: Settings, description: "Users, agent settings and system status." },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <DashboardShell>{children}</DashboardShell>
    </SessionProvider>
  );
}

function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const current = ALL_ITEMS.find((item) => isActive(pathname, item.href));

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 h-14 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="flex h-full items-center gap-3 px-4 md:px-6">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
            className="-ml-1 flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
          >
            <MenuIcon className="size-4" />
          </button>

          <Link href="/dashboard" aria-label="TALK2BIZZ overview" className="flex items-center gap-2">
            <LogoMark />
          </Link>
          <span className="text-muted-foreground/50" aria-hidden>
            /
          </span>
          <span className="text-sm font-medium">Workspace</span>
          {current && (
            <>
              <span className="hidden text-muted-foreground/50 sm:inline" aria-hidden>
                /
              </span>
              <span className="hidden text-sm text-muted-foreground sm:inline">{current.name}</span>
            </>
          )}

          <div className="ml-auto">
            <UserMenu />
          </div>
        </div>
      </header>

      <div className="flex">
        {/* The column stretches to the page height; the nav inside stays in view. */}
        <aside className="hidden w-60 shrink-0 border-r bg-sidebar md:block">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto px-3 py-5">
            <SidebarNav pathname={pathname} />
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-10">
            {current && (
              <div key={current.href} className="mb-8 animate-fade-up">
                <h1 className="text-2xl font-semibold tracking-tight">{current.name}</h1>
                <p className="mt-1.5 text-sm text-muted-foreground">{current.description}</p>
              </div>
            )}
            {children}
          </div>
        </main>
      </div>

      <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} pathname={pathname} />
    </div>
  );
}

function SidebarNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-6" aria-label="Main">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-1.5 px-2 text-xs font-medium text-muted-foreground">{group.label}</p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors",
                      active
                        ? "bg-sidebar-accent font-medium text-foreground"
                        : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function MobileNav({
  open,
  onOpenChange,
  pathname,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 md:hidden" />
        <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r bg-background px-3 py-4 shadow-xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:-translate-x-full data-starting-style:-translate-x-full md:hidden">
          <div className="mb-6 flex items-center justify-between px-2">
            <Dialog.Title className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
              <LogoMark />
              TALK2BIZZ
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close navigation"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <SidebarNav pathname={pathname} onNavigate={() => onOpenChange(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const menuItemClass =
  "flex h-8 cursor-default select-none items-center gap-2 rounded-md px-2 text-sm outline-none data-highlighted:bg-muted";

function UserMenu() {
  const { user, signOut } = useSession();
  const router = useRouter();
  const initials = `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Account menu"
        className="flex size-8 items-center justify-center rounded-full border bg-muted text-xs font-medium text-foreground transition-shadow hover:ring-3 hover:ring-ring/20 data-popup-open:ring-3 data-popup-open:ring-ring/30"
      >
        {initials}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={8} align="end">
          <Menu.Popup className="w-64 origin-[var(--transform-origin)] rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg outline-none transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <div className="px-2 py-2">
              <p className="truncate text-sm font-medium">
                {user.first_name} {user.last_name}
              </p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">{user.role}</p>
            </div>
            <Menu.Separator className="-mx-1 my-1 h-px bg-border" />
            <div className="flex items-center justify-between px-2 py-1.5 text-sm">
              <span className="text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>
            <Menu.Separator className="-mx-1 my-1 h-px bg-border" />
            <Menu.Item className={menuItemClass} onClick={() => router.push("/dashboard/settings")}>
              <Settings className="size-4 text-muted-foreground" aria-hidden />
              Settings
            </Menu.Item>
            <Menu.Item className={menuItemClass} onClick={signOut}>
              <LogOut className="size-4 text-muted-foreground" aria-hidden />
              Sign out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
