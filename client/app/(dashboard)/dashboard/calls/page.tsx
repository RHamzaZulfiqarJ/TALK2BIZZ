"use client";

import { useMemo, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Search, X } from "lucide-react";

import { SampleDataNote, StatCard } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Input } from "@/components/ui/form-field";
import { Segmented } from "@/components/ui/segmented";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Page } from "@/lib/api";

type CallOutcome = "Successful" | "No answer" | "Failed";
type Filter = "All" | CallOutcome;

interface CallRecord {
  id: number;
  business: string;
  contact: string;
  date: string;
  time: string;
  duration: string;
  outcome: CallOutcome;
  summary: string;
  handledBy: string;
}

const SAMPLE_CALLS: CallRecord[] = [
  { id: 1, business: "TechNova Solutions", contact: "Operations manager", date: "Nov 11, 2026", time: "10:30", duration: "04:32", outcome: "Successful", summary: "Introduced office automation services. The manager asked for a short proposal and a callback next week.", handledBy: "Agent" },
  { id: 2, business: "Urban Spaces", contact: "Managing director", date: "Nov 10, 2026", time: "14:15", duration: "00:00", outcome: "No answer", summary: "The call was not answered. An admin can approve another attempt.", handledBy: "Agent" },
  { id: 3, business: "Green Valley Foods", contact: "Business owner", date: "Nov 10, 2026", time: "11:45", duration: "03:18", outcome: "Successful", summary: "Introduction completed. The owner is interested in online orders and asked for prices.", handledBy: "Agent, then operator" },
  { id: 4, business: "Prime Care Clinic", contact: "Clinic manager", date: "Nov 09, 2026", time: "09:20", duration: "00:00", outcome: "Failed", summary: "The call could not be connected.", handledBy: "Agent" },
];

const OUTCOME_VALUE: Record<CallOutcome, string> = { Successful: "completed", "No answer": "no_answer", Failed: "failed" };
const OUTCOMES: CallOutcome[] = ["Successful", "No answer", "Failed"];

export default function CallsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState<CallRecord | null>(null);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return SAMPLE_CALLS.filter(
      (call) =>
        (filter === "All" || call.outcome === filter) &&
        (!query || [call.business, call.contact].some((value) => value.toLowerCase().includes(query))),
    );
  }, [search, filter]);

  const page: Page<CallRecord> = { items: visible, total: visible.length, page: 1, page_size: Math.max(visible.length, 1) };
  const count = (outcome: CallOutcome) => SAMPLE_CALLS.filter((call) => call.outcome === outcome).length;

  const columns: Column<CallRecord>[] = [
    {
      key: "business",
      header: "Business",
      cell: (call) => (
        <div>
          <p className="font-medium">{call.business}</p>
          <p className="text-xs text-muted-foreground">{call.contact}</p>
        </div>
      ),
    },
    {
      key: "when",
      header: "When",
      cell: (call) => (
        <span className="text-muted-foreground">
          {call.date} <span className="font-mono text-xs">{call.time}</span>
        </span>
      ),
    },
    { key: "duration", header: "Duration", cell: (call) => <span className="font-mono text-xs tabular-nums">{call.duration}</span> },
    { key: "handled", header: "Handled by", cell: (call) => <span className="text-muted-foreground">{call.handledBy}</span> },
    { key: "outcome", header: "Outcome", cell: (call) => <StatusBadge value={OUTCOME_VALUE[call.outcome]} label={call.outcome} /> },
  ];

  return (
    <div className="space-y-6">
      <SampleDataNote module="M9 Call records" />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="All calls" value={SAMPLE_CALLS.length} />
        {OUTCOMES.map((outcome) => (
          <StatCard key={outcome} label={outcome} value={count(outcome)} />
        ))}
      </section>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segmented
          label="Filter by outcome"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "All", label: "All", count: SAMPLE_CALLS.length },
            ...OUTCOMES.map((outcome) => ({ value: outcome, label: outcome, count: count(outcome) })),
          ]}
        />
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            aria-label="Search calls"
            placeholder="Search business or contact"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <DataTable
        caption="Call records"
        columns={columns}
        page={page}
        rowKey={(call) => String(call.id)}
        onRowClick={setSelected}
        empty={{ title: "No calls match", description: "Try another outcome or search term." }}
      />

      <Dialog.Root open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[30rem] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-popover text-popover-foreground shadow-lg transition-[scale,opacity] duration-200 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0">
            {selected && (
              <>
                <div className="flex items-start justify-between gap-4 border-b px-6 py-4">
                  <div>
                    <Dialog.Title className="text-base font-semibold tracking-tight">{selected.business}</Dialog.Title>
                    <Dialog.Description className="mt-0.5 text-sm text-muted-foreground">
                      {selected.contact} · {selected.date}, {selected.time}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close
                    aria-label="Close"
                    className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-4" />
                  </Dialog.Close>
                </div>
                <dl className="grid grid-cols-3 gap-px border-b bg-border">
                  {[
                    ["Outcome", <StatusBadge key="o" value={OUTCOME_VALUE[selected.outcome]} label={selected.outcome} />],
                    ["Duration", <span key="d" className="font-mono text-sm">{selected.duration}</span>],
                    ["Handled by", <span key="h" className="text-sm">{selected.handledBy}</span>],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="bg-popover px-6 py-3">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="mt-1">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="px-6 py-5">
                  <p className="text-xs font-medium text-muted-foreground">Summary</p>
                  <p className="mt-1.5 text-sm leading-6">{selected.summary}</p>
                </div>
              </>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
