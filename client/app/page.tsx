"use client";

import { useState } from "react";

const navigation = [
  { name: "Overview", icon: "grid" },
  { name: "Projects", icon: "folder" },
  { name: "Analytics", icon: "chart" },
  { name: "Tasks", icon: "check" },
  { name: "Messages", icon: "message" },
];

const projects = [
  { name: "Website Redesign", category: "Design", progress: 78, color: "bg-indigo-500", status: "In Progress", date: "Nov 12, 2026" },
  { name: "Mobile Application", category: "Development", progress: 45, color: "bg-blue-500", status: "In Progress", date: "Nov 18, 2026" },
  { name: "Marketing Campaign", category: "Marketing", progress: 100, color: "bg-emerald-500", status: "Completed", date: "Nov 02, 2026" },
  { name: "Dashboard System", category: "Development", progress: 32, color: "bg-violet-500", status: "In Progress", date: "Nov 24, 2026" },
];

const activities = [
  { title: "Website Redesign updated", detail: "Alex Morgan changed the homepage design", time: "10 minutes ago", color: "bg-indigo-500" },
  { title: "New project created", detail: "Mobile Application was created", time: "1 hour ago", color: "bg-blue-500" },
  { title: "Task completed", detail: "Landing page wireframe was completed", time: "3 hours ago", color: "bg-emerald-500" },
  { title: "New team member", detail: "Sarah joined your workspace", time: "Yesterday", color: "bg-violet-500" },
];

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 4 3 6-7" /></>,
    check: <><path d="m5 12 4 4L19 6" /><path d="M21 12a9 9 0 1 1-5.3-8.2" /></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.4.8L16 20.5h-3l-.4-1.8a8 8 0 0 1-1.5-.6l-1.7.8L7.9 16.5l1.4-1.2a7 7 0 0 1 0-1.6l-1.4-1.2 1.5-2.4 1.7.8a8 8 0 0 1 1.5-.6L13 8.5h3l.4 1.8a8 8 0 0 1 1.5.6l1.7-.8 1.5 2.4-1.4 1.2a7 7 0 0 1-.3 1.3z" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {paths[name]}
    </svg>
  );
}

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#111827] text-white transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>

        <div className="flex h-20 items-center justify-between border-b border-white/10 px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-xl font-bold">N</div>
            <span className="text-xl font-bold tracking-wide">NEXORA</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="text-slate-400 lg:hidden">✕</button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Workspace</p>

          <div className="space-y-1">
            {navigation.map((item) => (
              <button
                key={item.name}
                onClick={() => {
                  setActive(item.name);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active === item.name
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon name={item.icon} />
                {item.name}
                {item.name === "Messages" && (
                  <span className="ml-auto rounded-md bg-indigo-500/20 px-2 py-0.5 text-xs text-indigo-300">4</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-9 px-5">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Preferences</p>
          <button
            onClick={() => setActive("Settings")}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${active === "Settings" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
          >
            <Icon name="settings" />
            Settings
          </button>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <Icon name="arrow" />
            </div>
            <p className="font-semibold">Upgrade your plan</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">Unlock more features and improve your workflow.</p>
            <button className="mt-4 w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-200 transition">
              Explore Plans
            </button>
          </div>

          <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-600 font-semibold">HZ</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Hamza Zulfiqar</p>
              <p className="text-xs text-slate-400">Free Plan</p>
            </div>
            <button className="text-slate-400 hover:text-white">···</button>
          </div>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="text-slate-600 lg:hidden">
              <Icon name="menu" className="h-6 w-6" />
            </button>
            <div>
              <p className="text-sm text-slate-400">Workspace / {active}</p>
              <h1 className="text-xl font-bold">{active}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 md:flex">
              <Icon name="search" className="h-4 w-4 text-slate-400" />
              <input placeholder="Search anything..." className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-400 lg:w-52" />
              <span className="rounded border border-slate-200 bg-white px-1.5 text-xs text-slate-400">⌘ K</span>
            </div>

            <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50">
              <Icon name="bell" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 sm:flex">HZ</div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-5 sm:p-8 lg:p-10">

          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-400">Wednesday, November 4, 2026</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Good afternoon, Hamza 👋</h2>
              <p className="mt-2 text-sm text-slate-500">Here's what's happening with your workspace today.</p>
            </div>

            <button className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700">
              <Icon name="plus" className="h-4 w-4" />
              Create New Project
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total Projects", value: "24", change: "+12.5%", note: "from last month", icon: "folder", color: "bg-indigo-50 text-indigo-600" },
              { label: "Active Projects", value: "08", change: "+4.2%", note: "from last month", icon: "chart", color: "bg-blue-50 text-blue-600" },
              { label: "Completed Tasks", value: "156", change: "+18.3%", note: "from last month", icon: "check", color: "bg-emerald-50 text-emerald-600" },
              { label: "Pending Tasks", value: "12", change: "-2.4%", note: "from last month", icon: "clock", color: "bg-orange-50 text-orange-600" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">{stat.label}</span>
                  <div className={`rounded-xl p-2.5 ${stat.color}`}><Icon name={stat.icon} /></div>
                </div>
                <div className="mt-5 flex items-end justify-between">
                  <h3 className="text-3xl font-bold tracking-tight">{stat.value}</h3>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-emerald-600">{stat.change}</p>
                    <p className="mt-1 text-xs text-slate-400">{stat.note}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 grid gap-6 xl:grid-cols-3">

            <section className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">Workspace Activity</h3>
                  <p className="mt-1 text-sm text-slate-400">Your project activity over the week</p>
                </div>
                <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none">
                  <option>This Week</option>
                  <option>This Month</option>
                  <option>This Year</option>
                </select>
              </div>

              <div className="mt-8 flex h-64">
                <div className="flex flex-col justify-between pb-7 pr-4 text-xs text-slate-400">
                  <span>100</span>
                  <span>75</span>
                  <span>50</span>
                  <span>25</span>
                  <span>0</span>
                </div>
                <div className="relative flex flex-1 items-end justify-around border-b border-l border-slate-200 pb-0">
                  <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                    {[0, 1, 2, 3].map((item) => <div key={item} className="border-t border-dashed border-slate-100" />)}
                  </div>
                  {[
                    { day: "Mon", a: 45, b: 30 },
                    { day: "Tue", a: 65, b: 42 },
                    { day: "Wed", a: 50, b: 68 },
                    { day: "Thu", a: 85, b: 55 },
                    { day: "Fri", a: 70, b: 90 },
                    { day: "Sat", a: 55, b: 38 },
                    { day: "Sun", a: 90, b: 65 },
                  ].map((item) => (
                    <div key={item.day} className="z-10 flex h-full flex-col items-center justify-end">
                      <div className="flex h-[90%] items-end gap-1 sm:gap-2">
                        <div style={{ height: `${item.a}%` }} className="w-3 rounded-t-md bg-indigo-500 sm:w-5" />
                        <div style={{ height: `${item.b}%` }} className="w-3 rounded-t-md bg-indigo-200 sm:w-5" />
                      </div>
                      <span className="mt-3 text-xs text-slate-400">{item.day}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex gap-6">
                <div className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2.5 w-2.5 rounded-full bg-indigo-500" /> Completed</div>
                <div className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2.5 w-2.5 rounded-full bg-indigo-200" /> In Progress</div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold">Tasks Overview</h3>
                  <p className="mt-1 text-sm text-slate-400">Your task distribution</p>
                </div>
                <button className="text-slate-400 hover:text-indigo-600">···</button>
              </div>

              <div className="mt-8 flex justify-center">
                <div className="relative flex h-48 w-48 items-center justify-center rounded-full" style={{ background: "conic-gradient(#6366f1 0% 65%, #22c55e 65% 85%, #f59e0b 85% 100%)" }}>
                  <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
                    <span className="text-3xl font-bold">128</span>
                    <span className="text-xs text-slate-400">Total Tasks</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                {[
                  { name: "Completed", value: "83", percent: "65%", color: "bg-indigo-500" },
                  { name: "In Progress", value: "26", percent: "20%", color: "bg-emerald-500" },
                  { name: "Pending", value: "19", percent: "15%", color: "bg-amber-500" },
                ].map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                      <span className="text-sm text-slate-500">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold">{item.value}</span>
                      <span className="w-9 text-right text-xs text-slate-400">{item.percent}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="mt-7 grid gap-6 xl:grid-cols-3">

            <section className="rounded-2xl border border-slate-200 bg-white xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
                <div>
                  <h3 className="text-lg font-bold">Recent Projects</h3>
                  <p className="mt-1 text-sm text-slate-400">Track the progress of your projects</p>
                </div>
                <button className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View all projects →</button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left">
                  <thead>
                    <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <th className="px-6 py-4">Project</th>
                      <th className="px-6 py-4">Progress</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {projects.map((project) => (
                      <tr key={project.name} className="transition hover:bg-slate-50/70">
                        <td className="px-6 py-5">
                          <p className="text-sm font-semibold">{project.name}</p>
                          <p className="mt-1 text-xs text-slate-400">{project.category}</p>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                              <div style={{ width: `${project.progress}%` }} className={`h-full rounded-full ${project.color}`} />
                            </div>
                            <span className="text-xs font-semibold text-slate-500">{project.progress}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${project.status === "Completed" ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"}`}>{project.status}</span>
                        </td>
                        <td className="px-6 py-5 text-sm text-slate-500">{project.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold">Recent Activity</h3>
                  <p className="mt-1 text-sm text-slate-400">Latest workspace updates</p>
                </div>
                <button className="text-sm font-semibold text-indigo-600">View all</button>
              </div>

              <div className="mt-7 space-y-6">
                {activities.map((activity, index) => (
                  <div key={activity.title} className="relative flex gap-3">
                    {index !== activities.length - 1 && <div className="absolute left-[5px] top-4 h-12 w-px bg-slate-200" />}
                    <span className={`relative mt-1 h-3 w-3 shrink-0 rounded-full ring-4 ring-white ${activity.color}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{activity.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">{activity.detail}</p>
                      <p className="mt-2 text-xs text-slate-400">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-slate-200 py-6 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 Nexora. All rights reserved.</p>
            <p>Made for productive minds.</p>
          </footer>
        </div>
      </main>
    </div>
  );
}
