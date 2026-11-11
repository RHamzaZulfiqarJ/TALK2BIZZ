
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Users,
  UserCheck,
  Clock,
  Phone,
  MoreHorizontal,
  SlidersHorizontal,
  ArrowUpRight,
  Building2,
  MapPin,
  Plus,
  Download,
  Filter,
} from "lucide-react";

type LeadStatus = "New" | "Contacted" | "Qualified" | "Not Interested";

interface Lead {
  id: number;
  business: string;
  industry: string;
  location: string;
  contact: string;
  email: string;
  status: LeadStatus;
  source: string;
}

const initialLeads: Lead[] = [
  {
    id: 1,
    business: "Green Valley Foods",
    industry: "Food & Beverage",
    location: "Lahore, Pakistan",
    contact: "Business Owner",
    email: "contact@example.com",
    status: "New",
    source: "AI Discovery",
  },
  {
    id: 2,
    business: "Urban Spaces",
    industry: "Real Estate",
    location: "Islamabad, Pakistan",
    contact: "Managing Director",
    email: "info@example.com",
    status: "Contacted",
    source: "AI Discovery",
  },
  {
    id: 3,
    business: "TechNova Solutions",
    industry: "Technology",
    location: "Karachi, Pakistan",
    contact: "Operations Manager",
    email: "hello@example.com",
    status: "Qualified",
    source: "AI Discovery",
  },
  {
    id: 4,
    business: "Prime Care Clinic",
    industry: "Healthcare",
    location: "Lahore, Pakistan",
    contact: "Clinic Manager",
    email: "info@example.com",
    status: "New",
    source: "AI Discovery",
  },
  {
    id: 5,
    business: "Craft & Co.",
    industry: "Retail",
    location: "Faisalabad, Pakistan",
    contact: "Business Owner",
    email: "contact@example.com",
    status: "Not Interested",
    source: "Manual Entry",
  },
];

const statusStyles: Record<LeadStatus, string> = {
  New: "bg-[#F1E6DC] text-[#8B624B]",
  Contacted: "bg-blue-50 text-blue-700",
  Qualified: "bg-green-50 text-green-700",
  "Not Interested": "bg-red-50 text-red-600",
};

export default function LeadsPage() {
  const [leads, setLeads] = useState(initialLeads);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch =
        lead.business.toLowerCase().includes(search.toLowerCase()) ||
        lead.industry.toLowerCase().includes(search.toLowerCase()) ||
        lead.location.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || lead.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [leads, search, statusFilter]);

  const updateStatus = (id: number, status: LeadStatus) => {
    setLeads((current) =>
      current.map((lead) =>
        lead.id === id ? { ...lead, status } : lead
      )
    );
  };

  const stats = [
    {
      label: "Total Leads",
      value: leads.length,
      icon: Users,
      detail: "All discovered businesses",
    },
    {
      label: "New Leads",
      value: leads.filter((lead) => lead.status === "New").length,
      icon: UserCheck,
      detail: "Awaiting review",
    },
    {
      label: "Contacted",
      value: leads.filter((lead) => lead.status === "Contacted").length,
      icon: Phone,
      detail: "Previously contacted",
    },
    {
      label: "Qualified",
      value: leads.filter((lead) => lead.status === "Qualified").length,
      icon: Clock,
      detail: "Potential opportunities",
    },
  ];

  return (
    <div className="space-y-7">

      {/* Page Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-[#443832]">
            Lead Management
          </h2>
          <p className="mt-1 text-sm text-[#79685D]">
            Organize, review and manage your discovered businesses.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-[#E8DCD1] bg-white px-4 py-2.5 text-sm font-medium text-[#79685D] transition hover:bg-[#F1E6DC]"
          >
            <Download size={16} />
            Export
          </button>

          <Link
            href="/Dashboard/discover"
            className="flex items-center gap-2 rounded-xl bg-[#8B624B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#744F3D]"
          >
            <Plus size={17} />
            Discover Businesses
          </Link>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E8DCD1] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1E6DC] text-[#8B624B]">
                  <Icon size={19} />
                </div>
                <span className="text-xs font-medium text-[#79685D]">
                  CRM
                </span>
              </div>

              <p className="mt-5 text-2xl font-semibold text-[#443832]">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-[#443832]">
                {stat.label}
              </p>
              <p className="mt-1 text-xs text-[#79685D]">
                {stat.detail}
              </p>
            </div>
          );
        })}
      </div>

      {/* Lead Table */}
      <section className="overflow-hidden rounded-2xl border border-[#E8DCD1] bg-white shadow-sm">

        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8DCD1] p-5 lg:flex-row lg:items-center">
          <div>
            <h3 className="font-semibold text-[#443832]">
              All Business Leads
            </h3>
            <p className="mt-1 text-xs text-[#79685D]">
              Review your business discovery records.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A18D80]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search businesses..."
                className="w-full rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] py-2.5 pl-9 pr-3 text-sm text-[#443832] outline-none transition placeholder:text-[#A18D80] focus:border-[#C18B68] sm:w-56"
              />
            </div>

            <div className="relative">
              <Filter
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8B624B]"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] py-2.5 pl-9 pr-8 text-sm text-[#443832] outline-none focus:border-[#C18B68] sm:w-44"
              >
                <option value="All">All Statuses</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Qualified">Qualified</option>
                <option value="Not Interested">Not Interested</option>
              </select>
              <SlidersHorizontal
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8B624B]"
              />
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between px-5 py-3">
          <p className="text-xs text-[#79685D]">
            Showing <span className="font-semibold text-[#443832]">{filteredLeads.length}</span> of{" "}
            <span className="font-semibold text-[#443832]">{leads.length}</span> leads
          </p>
          <span className="text-xs text-[#79685D]">
            Updated locally
          </span>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F5EEE8]">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#79685D]">
                <th className="px-5 py-4">Business</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Source</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0E7DF]">
              {filteredLeads.map((lead) => (
                <tr
                  key={lead.id}
                  className="transition hover:bg-[#FAF8F5]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E6DC] text-[#8B624B]">
                        <Building2 size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#443832]">
                          {lead.business}
                        </p>
                        <p className="mt-1 text-xs text-[#79685D]">
                          {lead.industry}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm text-[#443832]">
                      {lead.contact}
                    </p>
                    <p className="mt-1 text-xs text-[#79685D]">
                      {lead.email}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 text-sm text-[#79685D]">
                      <MapPin size={14} />
                      {lead.location}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-xs text-[#79685D]">
                      {lead.source}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        updateStatus(lead.id, e.target.value as LeadStatus)
                      }
                      className={`rounded-full border-0 px-3 py-1.5 text-xs font-medium outline-none ${statusStyles[lead.status]}`}
                      aria-label={`Change status for ${lead.business}`}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Not Interested">Not Interested</option>
                    </select>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      aria-label={`More actions for ${lead.business}`}
                      title="More actions"
                      className="rounded-lg p-2 text-[#79685D] transition hover:bg-[#F1E6DC] hover:text-[#8B624B]"
                    >
                      <MoreHorizontal size={18} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1E6DC] text-[#8B624B]">
                      <Search size={20} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#443832]">
                      No leads found
                    </p>
                    <p className="mt-1 text-xs text-[#79685D]">
                      Try changing your search or filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="flex flex-col justify-between gap-2 border-t border-[#E8DCD1] px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-[#79685D]">
            Lead status changes are currently stored in local page state.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("All");
            }}
            className="flex items-center gap-1 text-xs font-semibold text-[#8B624B] hover:text-[#C18B68]"
          >
            Clear filters
            <ArrowUpRight size={13} />
          </button>
        </div>
      </section>

      {/* Human Supervision Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E8DCD1] bg-[#F1E6DC]/60 p-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B624B]">
          <Users size={17} />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-[#443832]">
            Human-controlled lead management
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#79685D]">
            Leads can be reviewed and organized here. Selecting a lead does not
            authorize an outbound call. Each call must receive separate admin
            approval through the Approvals section.
          </p>
        </div>
      </div>

    </div>
  );
}
