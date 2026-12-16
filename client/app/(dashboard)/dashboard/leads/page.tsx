"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { SampleDataNote, StatCard } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Input } from "@/components/ui/form-field";
import { Segmented } from "@/components/ui/segmented";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Page } from "@/lib/api";
import { cn } from "@/lib/utils";

type LeadStatus = "New" | "Contacted" | "Qualified" | "Not Interested";
type Filter = "All" | LeadStatus;

interface Lead {
  id: number;
  business: string;
  industry: string;
  location: string;
  contact: string;
  status: LeadStatus;
  source: string;
}

const SAMPLE_LEADS: Lead[] = [
  { id: 1, business: "Green Valley Foods", industry: "Food & Beverage", location: "Lahore", contact: "Business owner", status: "New", source: "Search" },
  { id: 2, business: "Urban Spaces", industry: "Real Estate", location: "Islamabad", contact: "Managing director", status: "Contacted", source: "Search" },
  { id: 3, business: "TechNova Solutions", industry: "Technology", location: "Karachi", contact: "Operations manager", status: "Qualified", source: "Search" },
  { id: 4, business: "Prime Care Clinic", industry: "Healthcare", location: "Lahore", contact: "Clinic manager", status: "New", source: "Search" },
  { id: 5, business: "Craft & Co.", industry: "Retail", location: "Faisalabad", contact: "Business owner", status: "Not Interested", source: "Manual entry" },
];

/** Sample statuses shown with the real lead-status colours. */
const STATUS_VALUE: Record<LeadStatus, string> = {
  New: "discovered",
  Contacted: "contacted",
  Qualified: "qualified",
  "Not Interested": "not_interested",
};

const STATUSES: LeadStatus[] = ["New", "Contacted", "Qualified", "Not Interested"];

export default function LeadsPage() {
  const [leads, setLeads] = useState(SAMPLE_LEADS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return leads.filter(
      (lead) =>
        (filter === "All" || lead.status === filter) &&
        (!query || [lead.business, lead.industry, lead.location].some((value) => value.toLowerCase().includes(query))),
    );
  }, [leads, search, filter]);

  const page: Page<Lead> = { items: visible, total: visible.length, page: 1, page_size: Math.max(visible.length, 1) };
  const count = (status: LeadStatus) => leads.filter((lead) => lead.status === status).length;

  function updateStatus(id: number, status: LeadStatus) {
    setLeads((current) => current.map((lead) => (lead.id === id ? { ...lead, status } : lead)));
  }

  const columns: Column<Lead>[] = [
    {
      key: "business",
      header: "Business",
      cell: (lead) => (
        <div>
          <p className="font-medium">{lead.business}</p>
          <p className="text-xs text-muted-foreground">{lead.industry}</p>
        </div>
      ),
    },
    { key: "location", header: "City", cell: (lead) => <span className="text-muted-foreground">{lead.location}</span> },
    { key: "contact", header: "Contact", cell: (lead) => <span className="text-muted-foreground">{lead.contact}</span> },
    { key: "source", header: "Source", cell: (lead) => <span className="text-muted-foreground">{lead.source}</span> },
    {
      key: "status",
      header: "Status",
      cell: (lead) => <StatusBadge value={STATUS_VALUE[lead.status]} label={lead.status} />,
    },
    {
      key: "change",
      header: <span className="sr-only">Change status</span>,
      className: "w-44",
      cell: (lead) => (
        <select
          aria-label={`Change status of ${lead.business}`}
          value={lead.status}
          onChange={(event) => updateStatus(lead.id, event.target.value as LeadStatus)}
          className="h-8 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs outline-none transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SampleDataNote module="M4 Leads & contacts" />
        <Link href="/dashboard/discover" className={cn(buttonVariants({ size: "lg" }), "px-3")}>
          <Plus /> Find businesses
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="All leads" value={leads.length} />
        <StatCard label="New" value={count("New")} />
        <StatCard label="Contacted" value={count("Contacted")} />
        <StatCard label="Qualified" value={count("Qualified")} />
      </section>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segmented
          label="Filter by status"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "All", label: "All", count: leads.length },
            ...STATUSES.map((status) => ({ value: status, label: status, count: count(status) })),
          ]}
          className="max-w-full overflow-x-auto"
        />
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            aria-label="Search leads"
            placeholder="Search business, type or city"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <DataTable
        caption="Leads"
        columns={columns}
        page={page}
        rowKey={(lead) => String(lead.id)}
        empty={{ title: "No leads match", description: "Try another status or search term." }}
      />
    </div>
  );
}
