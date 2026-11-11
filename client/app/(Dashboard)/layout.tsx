
"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  Search,
  Users,
  ShieldCheck,
  Phone,
  ClipboardList,
} from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
}

const navigation = [
  { name: "Overview", href: "/Dashboard", icon: LayoutDashboard },
  { name: "Discover", href: "/Dashboard/discover", icon: Search },
  { name: "Leads", href: "/Dashboard/leads", icon: Users },
  { name: "Approvals", href: "/Dashboard/approvals", icon: ShieldCheck },
  { name: "Calling", href: "/Dashboard/calling", icon: Phone },
  { name: "Calls", href: "/Dashboard/calls", icon: ClipboardList },
];

const pageDetails: Record<string, { title: string; description: string }> = {
  "/Dashboard": {
    title: "Business Overview",
    description:
      "Your business operations, AI activity and performance at a glance.",
  },
  "/Dashboard/discover": {
    title: "Business Discovery",
    description:
      "Discover and explore potential business opportunities.",
  },
  "/Dashboard/leads": {
    title: "Leads & CRM",
    description:
      "Review, organize and manage your business leads.",
  },
  "/Dashboard/approvals": {
    title: "Human Approvals",
    description:
      "Review and authorize actions before AI agents proceed.",
  },
  "/Dashboard/calling": {
    title: "AI Calling",
    description:
      "Manage your approved AI calling operations.",
  },
  "/Dashboard/calls": {
    title: "Call Records",
    description:
      "Monitor call activity, outcomes and summaries.",
  },
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const pathname = usePathname();

  const currentPage = pageDetails[pathname] || {
    title: "Admin Workspace",
    description: "Manage your TALK2BIZZ business operations.",
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#443832]">

      {/* Top Brand Header */}
      <header className="sticky top-0 z-50 border-b border-[#E8DCD1] bg-[#FAF8F5]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between px-5 md:px-8 lg:px-10">

          {/* Brand */}
          <Link href="/Dashboard" className="flex items-center gap-3">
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

            {/* Admin Profile */}
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-[#E8DCD1] bg-white py-1.5 pl-1.5 pr-3 transition hover:border-[#C18B68]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F1E6DC] text-sm font-semibold text-[#8B624B]">
                A
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold text-[#443832]">
                  Admin
                </p>
                <p className="text-[10px] text-[#79685D]">
                  Administrator
                </p>
              </div>

              <ChevronDown
                size={15}
                className="hidden text-[#79685D] sm:block"
              />
            </button>

          </div>
        </div>

        {/* Horizontal Navigation */}
        <div className="border-t border-[#E8DCD1]/80">
          <nav className="mx-auto flex max-w-[1600px] items-center gap-1 overflow-x-auto px-5 py-2 md:px-8 lg:px-10">
            {navigation.map((item) => {
              const Icon = item.icon;

              const isActive =
                pathname === item.href ||
                (item.href !== "/Dashboard" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#8B624B] text-white shadow-sm"
                      : "text-[#79685D] hover:bg-[#F1E6DC] hover:text-[#443832]"
                  }`}
                >
                  <Icon size={15} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-[1600px] px-5 py-7 md:px-8 md:py-9 lg:px-10">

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
  );
}
