"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  LogOut,
  LayoutDashboard,
  Search,
  Users,
  ShieldCheck,
  Phone,
  ClipboardList,
  CalendarDays,
  Settings,
} from "lucide-react";

import { SessionProvider, useSession } from "@/components/auth/SessionProvider";

interface DashboardLayoutProps {
  children: ReactNode;
}

const navigation = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Discover", href: "/dashboard/discover", icon: Search },
  { name: "Leads", href: "/dashboard/leads", icon: Users },
  { name: "Approvals", href: "/dashboard/approvals", icon: ShieldCheck },
  { name: "Calling", href: "/dashboard/calling", icon: Phone },
  { name: "Calls", href: "/dashboard/calls", icon: ClipboardList },
  { name: "Schedule", href: "/dashboard/schedule", icon: CalendarDays },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

const pageDetails: Record<string, { title: string; description: string }> = {
  "/dashboard": {
    title: "Business Overview",
    description:
      "Your business operations, AI activity and performance at a glance.",
  },
  "/dashboard/discover": {
    title: "Business Discovery",
    description:
      "Discover and explore potential business opportunities.",
  },
  "/dashboard/leads": {
    title: "Leads & CRM",
    description:
      "Review, organize and manage your business leads.",
  },
  "/dashboard/approvals": {
    title: "Human Approvals",
    description:
      "Review and authorize actions before AI agents proceed.",
  },
  "/dashboard/calling": {
    title: "AI Calling",
    description:
      "Manage your approved AI calling operations.",
  },
  "/dashboard/calls": {
    title: "Call Records",
    description:
      "Monitor call activity, outcomes and summaries.",
  },
  "/dashboard/schedule": {
    title: "Schedule",
    description:
      "Callbacks, follow-up tasks and meetings with businesses.",
  },
  "/dashboard/settings": {
    title: "Settings",
    description:
      "Users, agent configurations and compliance.",
  },
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <SessionProvider>
      <DashboardShell>{children}</DashboardShell>
    </SessionProvider>
  );
}

function DashboardShell({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const { user, signOut } = useSession();

  const currentPage = pageDetails[pathname] || {
    title: "Admin Workspace",
    description: "Manage your TALK2BIZZ business operations.",
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#443832]">

      {/* Top Brand Header */}
      <header className="sticky top-0 z-50 border-b border-[#E8DCD1] bg-[#FAF8F5]/95 backdrop-blur-xl">
        <div className="flex h-[76px] items-center justify-between px-5 md:px-8 lg:px-10">

          {/* Brand */}
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B624B] text-white">
              <span className="text-lg font-bold">T</span>
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#443832]">
                TALK2BIZZ
              </h2>
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#79685D]">
                Business Workspace
              </p>
            </div>
          </Link>

          {/* Header Actions */}
          <div className="flex items-center gap-3 md:gap-5">

            {/* Notifications */}
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8DCD1] bg-white text-[#8B624B] transition hover:border-[#C18B68] hover:bg-[#F1E6DC]"
            >
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-[#C18B68]" />
            </button>

            {/* Signed-in User */}
            <div className="flex items-center gap-2 rounded-xl border border-[#E8DCD1] bg-white py-1.5 pl-1.5 pr-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F1E6DC] text-sm font-semibold text-[#8B624B]">
                {user.first_name.charAt(0).toUpperCase()}
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold text-[#443832]">
                  {user.first_name} {user.last_name}
                </p>
                <p className="text-[10px] text-[#79685D]">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Sign Out */}
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8DCD1] bg-white text-[#8B624B] transition hover:border-[#C18B68] hover:bg-[#F1E6DC]"
            >
              <LogOut size={18} />
            </button>

          </div>
        </div>
      </header>

      {/* Dashboard Layout */}
      <div className="flex min-h-[calc(100vh-76px)]">

        {/* Vertical Sidebar */}
        <aside className="sticky top-[76px] hidden h-[calc(100vh-76px)] w-[250px] shrink-0 border-r border-[#E8DCD1] bg-[#FAF8F5] px-4 py-7 md:block">

          <div className="mb-5 px-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A18B7C]">
              Workspace
            </p>
          </div>

          <nav className="flex flex-col gap-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;

              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#8B624B] text-white shadow-sm"
                      : "text-[#79685D] hover:bg-[#F1E6DC] hover:text-[#443832]"
                  }`}
                >
                  <Icon
                    size={18}
                    className={
                      isActive
                        ? "text-white"
                        : "text-[#8B624B] group-hover:text-[#443832]"
                    }
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="absolute bottom-6 left-4 right-4 rounded-xl border border-[#E8DCD1] bg-[#F5EEE8] p-4">
            <p className="text-xs font-semibold text-[#443832]">
              Human-Supervised AI
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[#79685D]">
              Review and approve important AI actions before execution.
            </p>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 px-5 py-7 md:px-8 md:py-9 lg:px-10">

          {/* Page Heading */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-[#443832] md:text-3xl">
              {currentPage.title}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#79685D]">
              {currentPage.description}
            </p>
          </div>

          {/* Individual Page Content */}
          {children}

        </main>
      </div>
    </div>
  );
}
