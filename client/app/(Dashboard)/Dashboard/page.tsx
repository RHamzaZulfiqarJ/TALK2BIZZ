"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Link from "next/link";
import {
    ArrowUpRight,
    Search,
    Phone,
    ShieldCheck,
    Users,
    Activity,
    Clock3,
    ChevronRight,
    Sparkles,
    CircleCheck,
} from "lucide-react";

const stats = [
    {
        label: "Total Leads",
        value: "—",
        note: "Businesses saved in CRM",
        icon: Users,
        color: "bg-[#F1E6DC] text-[#8B624B]",
    },
    {
        label: "Pending Approvals",
        value: "—",
        note: "Awaiting admin review",
        icon: ShieldCheck,
        color: "bg-[#F5EEE8] text-[#8B624B]",
    },
    {
        label: "Calls Completed",
        value: "—",
        note: "Approved outbound calls",
        icon: Phone,
        color: "bg-[#F1E6DC] text-[#8B624B]",
    },
];

const agents = [
    {
        name: "Business Discovery Agent",
        description: "Finds and analyzes potential businesses",
        icon: Search,
        status: "Ready",
        statusColor: "bg-[#E8F0E7] text-[#52734F]",
    },
    {
        name: "AI Voice Agent",
        description: "Handles individually approved calls",
        icon: Phone,
        status: "Ready",
        statusColor: "bg-[#E8F0E7] text-[#52734F]",
    },
];

const pipeline = [
    { label: "Discovered", width: "100%" },
    { label: "Analyzed", width: "80%" },
    { label: "Reviewed", width: "60%" },
    { label: "Approved", width: "40%" },
    { label: "Called", width: "20%" },
];

export default function DashboardPage() {
    const router = useRouter();

    const [user, setUser] = useState<{
        user_id: number;
        user_fname: string;
        user_lname: string;
        user_email: string;
    } | null>(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkSession = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, {
                    method: "GET",
                    credentials: "include",
                });

                if (!response.ok) {
                    router.replace("/login");
                    return;
                }

                const data = await response.json();
                setUser(data);
            } catch {
                router.replace("/login");
            } finally {
                setLoading(false);
            }
        };

        checkSession();
    }, [router]);

    const handleLogout = async () => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`, {
                method: "POST",
                credentials: "include",
            });
        } finally {
            router.replace("/Login");
            router.refresh();
        }
    };

    if (loading || !user) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#79685D]">
                Loading your workspace...
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#8B624B]">
                        <Sparkles size={14} />
                        Workspace Overview
                    </div>

                    <h2 className="text-2xl font-semibold tracking-tight text-[#443832] md:text-3xl">
                        Welcome, {user.user_fname}.
                    </h2>

                    <p className="mt-2 text-sm text-[#79685D]">
                        Keep track of your AI agents, leads and business operations.
                    </p>
                </div>

                <Link
                    href="/Dashboard/discover"
                    className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#8B624B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#C18B68]"
                >
                    Discover Businesses
                    <ArrowUpRight size={16} />
                </Link>

                <button
                    onClick={handleLogout}
                    className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#E8DCD1] bg-white px-5 py-3 text-sm font-medium text-[#443832] transition hover:bg-[#F1E6DC]"
                >
                    Sign out
                </button>
            </section>

            {/* Bento Grid */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* AI Operations Panel */}
                <div className="relative overflow-hidden rounded-2xl bg-[#443832] p-6 text-white shadow-sm lg:col-span-7 lg:p-8">
                    <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#8B624B]/30 blur-3xl" />

                    <div className="relative">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#D8B99F]">
                            <Activity size={15} />
                            AI Operations
                        </div>

                        <h3 className="mt-5 max-w-md text-2xl font-semibold leading-tight md:text-3xl">
                            Intelligent business operations. Human-controlled decisions.
                        </h3>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-[#F1E6DC]/75">
                            Your AI agents discover opportunities and assist with outreach, while you stay in control of
                            every important action.
                        </p>

                        <div className="mt-8 grid grid-cols-2 gap-3">
                            {agents.map((agent) => {
                                const Icon = agent.icon;

                                return (
                                    <div
                                        key={agent.name}
                                        className="rounded-xl border border-white/10 bg-white/[0.07] p-4"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <Icon size={19} className="text-[#D8B99F]" />
                                            <span className="rounded-full bg-white/10 px-2 py-1 text-[10px] text-[#F1E6DC]">
                                                {agent.status}
                                            </span>
                                        </div>

                                        <h4 className="mt-4 text-sm font-semibold">{agent.name}</h4>

                                        <p className="mt-1 text-xs leading-5 text-[#F1E6DC]/65">{agent.description}</p>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-[#D8B99F]">
                            <ShieldCheck size={15} />
                            Human supervision remains enabled
                        </div>
                    </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className="flex items-center justify-between rounded-2xl border border-[#E8DCD1] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                            >
                                <div>
                                    <p className="text-sm font-medium text-[#79685D]">{stat.label}</p>

                                    <p className="mt-2 text-3xl font-semibold tracking-tight text-[#443832]">
                                        {stat.value}
                                    </p>

                                    <p className="mt-1 text-xs text-[#79685D]">{stat.note}</p>
                                </div>

                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                                    <Icon size={21} />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Lead Pipeline */}
                <div className="rounded-2xl border border-[#E8DCD1] bg-white p-6 shadow-sm lg:col-span-7">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h3 className="text-base font-semibold text-[#443832]">Lead Journey</h3>
                            <p className="mt-1 text-xs text-[#79685D]">Follow businesses through your workflow.</p>
                        </div>

                        <div className="rounded-lg bg-[#F1E6DC] p-2 text-[#8B624B]">
                            <Users size={18} />
                        </div>
                    </div>

                    <div className="mt-7 space-y-5">
                        {pipeline.map((stage, index) => (
                            <div key={stage.label}>
                                <div className="mb-2 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F1E6DC] text-[10px] font-semibold text-[#8B624B]">
                                            {index + 1}
                                        </span>

                                        <span className="text-sm font-medium text-[#443832]">{stage.label}</span>
                                    </div>

                                    <span className="text-xs text-[#79685D]">—</span>
                                </div>

                                <div className="ml-9 h-2 overflow-hidden rounded-full bg-[#F1E6DC]">
                                    <div className="h-full rounded-full bg-[#C18B68]" style={{ width: "0%" }} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <Link
                        href="/Dashboard/leads"
                        className="mt-7 flex items-center justify-between border-t border-[#E8DCD1] pt-4 text-sm font-medium text-[#8B624B] transition hover:text-[#C18B68]"
                    >
                        View all leads
                        <ChevronRight size={17} />
                    </Link>
                </div>

                {/* Approval Panel */}
                <div className="rounded-2xl border border-[#E8DCD1] bg-[#F1E6DC] p-6 shadow-sm lg:col-span-5">
                    <div className="flex items-center justify-between">
                        <div className="rounded-xl bg-[#FAF8F5] p-3 text-[#8B624B]">
                            <ShieldCheck size={21} />
                        </div>

                        <span className="rounded-full bg-white/70 px-3 py-1 text-[10px] font-semibold text-[#8B624B]">
                            ADMIN CONTROL
                        </span>
                    </div>

                    <h3 className="mt-5 text-xl font-semibold text-[#443832]">Your approval center</h3>

                    <p className="mt-2 text-sm leading-6 text-[#79685D]">
                        Review leads and authorize individual outbound calls before the AI Voice Agent proceeds.
                    </p>

                    <div className="mt-6 space-y-3">
                        <div className="flex items-center gap-3 rounded-xl bg-white/70 p-3">
                            <Clock3 size={18} className="text-[#8B624B]" />
                            <div className="flex-1">
                                <p className="text-xs font-semibold text-[#443832]">Pending reviews</p>
                                <p className="text-[11px] text-[#79685D]">Awaiting your decision</p>
                            </div>
                            <span className="text-lg font-semibold text-[#443832]">—</span>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl bg-white/70 p-3">
                            <CircleCheck size={18} className="text-[#8B624B]" />
                            <div className="flex-1">
                                <p className="text-xs font-semibold text-[#443832]">Human oversight</p>
                                <p className="text-[11px] text-[#79685D]">Individual call approval required</p>
                            </div>
                        </div>
                    </div>

                    <Link
                        href="/Dashboard/approvals"
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B624B] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#C18B68]"
                    >
                        Open approvals
                        <ArrowUpRight size={16} />
                    </Link>
                </div>

                {/* Recent Activity */}
                <div className="rounded-2xl border border-[#E8DCD1] bg-white p-6 shadow-sm lg:col-span-12">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h3 className="text-base font-semibold text-[#443832]">Workspace Activity</h3>
                            <p className="mt-1 text-xs text-[#79685D]">An overview of important business operations.</p>
                        </div>

                        <div className="rounded-lg bg-[#F1E6DC] p-2 text-[#8B624B]">
                            <Activity size={18} />
                        </div>
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-3">
                        <div className="flex items-start gap-3 rounded-xl bg-[#FAF8F5] p-4">
                            <div className="rounded-lg bg-[#F1E6DC] p-2 text-[#8B624B]">
                                <Search size={17} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-[#443832]">Business Discovery</p>
                                <p className="mt-1 text-xs leading-5 text-[#79685D]">
                                    Discovered businesses will appear here.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl bg-[#FAF8F5] p-4">
                            <div className="rounded-lg bg-[#F1E6DC] p-2 text-[#8B624B]">
                                <Phone size={17} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-[#443832]">Calling Activity</p>
                                <p className="mt-1 text-xs leading-5 text-[#79685D]">
                                    Approved call updates will appear here.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl bg-[#FAF8F5] p-4">
                            <div className="rounded-lg bg-[#F1E6DC] p-2 text-[#8B624B]">
                                <ShieldCheck size={17} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-[#443832]">Admin Decisions</p>
                                <p className="mt-1 text-xs leading-5 text-[#79685D]">
                                    Your recent approvals will appear here.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
