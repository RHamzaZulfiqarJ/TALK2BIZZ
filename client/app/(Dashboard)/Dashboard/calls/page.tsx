
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarDays,
  FileText,
  Building2,
  Filter,
  ArrowUpRight,
  Headset,
} from "lucide-react";

type CallOutcome = "Successful" | "No Answer" | "Failed";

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

const callRecords: CallRecord[] = [
  {
    id: 1,
    business: "TechNova Solutions",
    contact: "Operations Manager",
    date: "Nov 11, 2026",
    time: "10:30 AM",
    duration: "04:32",
    outcome: "Successful",
    summary: "Initial introduction and discussion of business automation services.",
    handledBy: "AI Voice Agent",
  },
  {
    id: 2,
    business: "Urban Spaces",
    contact: "Managing Director",
    date: "Nov 10, 2026",
    time: "02:15 PM",
    duration: "00:00",
    outcome: "No Answer",
    summary: "The call was not answered. A follow-up can be considered by the administrator.",
    handledBy: "AI Voice Agent",
  },
  {
    id: 3,
    business: "Green Valley Foods",
    contact: "Business Owner",
    date: "Nov 10, 2026",
    time: "11:45 AM",
    duration: "03:18",
    outcome: "Successful",
    summary: "Business introduction completed and potential interest discussed.",
    handledBy: "AI Voice Agent",
  },
  {
    id: 4,
    business: "Prime Care Clinic",
    contact: "Clinic Manager",
    date: "Nov 09, 2026",
    time: "09:20 AM",
    duration: "00:00",
    outcome: "Failed",
    summary: "The call could not be completed.",
    handledBy: "AI Voice Agent",
  },
];

const outcomeStyles: Record<CallOutcome, string> = {
  Successful: "bg-green-50 text-green-700",
  "No Answer": "bg-[#F8EEDF] text-[#A36C35]",
  Failed: "bg-red-50 text-red-600",
};

export default function CallsPage() {
  const [search, setSearch] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState("All");
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null);

  const filteredCalls = useMemo(() => {
    return callRecords.filter((call) => {
      const matchesSearch =
        call.business.toLowerCase().includes(search.toLowerCase()) ||
        call.contact.toLowerCase().includes(search.toLowerCase());

      const matchesOutcome =
        outcomeFilter === "All" || call.outcome === outcomeFilter;

      return matchesSearch && matchesOutcome;
    });
  }, [search, outcomeFilter]);

  const successfulCalls = callRecords.filter(
    (call) => call.outcome === "Successful"
  ).length;

  const unansweredCalls = callRecords.filter(
    (call) => call.outcome === "No Answer"
  ).length;

  const failedCalls = callRecords.filter(
    (call) => call.outcome === "Failed"
  ).length;

  const stats = [
    {
      label: "Total Calls",
      value: callRecords.length,
      icon: Phone,
      detail: "Recorded call sessions",
    },
    {
      label: "Successful",
      value: successfulCalls,
      icon: CheckCircle2,
      detail: "Completed successfully",
    },
    {
      label: "No Answer",
      value: unansweredCalls,
      icon: PhoneIncoming,
      detail: "Not answered",
    },
    {
      label: "Failed",
      value: failedCalls,
      icon: XCircle,
      detail: "Unsuccessful attempts",
    },
  ];

  return (
    <div className="space-y-7">

      {/* Page Introduction */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-[#443832]">
            Call History & Records
          </h2>
          <p className="mt-1 text-sm text-[#79685D]">
            Review call activity, outcomes, summaries and interaction records.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E8DCD1] bg-white px-4 py-2.5">
          <FileText size={16} className="text-[#8B624B]" />
          <span className="text-xs font-medium text-[#79685D]">
            Call records overview
          </span>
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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1E6DC] text-[#8B624B]">
                <Icon size={19} />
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

      {/* Call Records */}
      <section className="overflow-hidden rounded-2xl border border-[#E8DCD1] bg-white shadow-sm">

        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8DCD1] p-5 lg:flex-row lg:items-center">
          <div>
            <h3 className="font-semibold text-[#443832]">
              All Call Records
            </h3>
            <p className="mt-1 text-xs text-[#79685D]">
              Browse and inspect individual call sessions.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A18D80]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search business..."
                className="w-full rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] py-2.5 pl-9 pr-3 text-sm text-[#443832] outline-none placeholder:text-[#A18D80] focus:border-[#C18B68] sm:w-52"
              />
            </div>

            <div className="relative">
              <Filter
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8B624B]"
              />
              <select
                value={outcomeFilter}
                onChange={(e) => setOutcomeFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] py-2.5 pl-9 pr-8 text-sm text-[#443832] outline-none focus:border-[#C18B68] sm:w-44"
              >
                <option value="All">All Outcomes</option>
                <option value="Successful">Successful</option>
                <option value="No Answer">No Answer</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3">
          <p className="text-xs text-[#79685D]">
            Showing{" "}
            <span className="font-semibold text-[#443832]">
              {filteredCalls.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#443832]">
              {callRecords.length}
            </span>{" "}
            records
          </p>

          <span className="flex items-center gap-1.5 text-xs text-[#79685D]">
            <CalendarDays size={13} />
            Recent activity
          </span>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F5EEE8]">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#79685D]">
                <th className="px-5 py-4">Business</th>
                <th className="px-5 py-4">Date & Time</th>
                <th className="px-5 py-4">Duration</th>
                <th className="px-5 py-4">Handled By</th>
                <th className="px-5 py-4">Outcome</th>
                <th className="px-5 py-4 text-right">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0E7DF]">
              {filteredCalls.map((call) => (
                <tr
                  key={call.id}
                  className="transition hover:bg-[#FAF8F5]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E6DC] text-[#8B624B]">
                        <Building2 size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#443832]">
                          {call.business}
                        </p>
                        <p className="mt-1 text-xs text-[#79685D]">
                          {call.contact}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm text-[#443832]">{call.date}</p>
                    <p className="mt-1 text-xs text-[#79685D]">
                      {call.time}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="flex items-center gap-1.5 text-sm text-[#79685D]">
                      <Clock size={14} />
                      {call.duration}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="flex items-center gap-1.5 text-xs text-[#79685D]">
                      <Headset size={14} />
                      {call.handledBy}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${outcomeStyles[call.outcome]}`}
                    >
                      {call.outcome}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedCall(call)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#8B624B] transition hover:bg-[#F1E6DC]"
                    >
                      View
                      <ArrowUpRight size={13} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCalls.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <Search
                      size={25}
                      className="mx-auto text-[#C18B68]"
                    />
                    <p className="mt-3 text-sm font-semibold text-[#443832]">
                      No call records found
                    </p>
                    <p className="mt-1 text-xs text-[#79685D]">
                      Try another search term or outcome filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#E8DCD1] px-5 py-4">
          <p className="text-xs text-[#79685D]">
            These are sample records for the frontend prototype.
          </p>
        </div>
      </section>

      {/* Call Details Modal */}
      {selectedCall && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#443832]/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCall(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="call-details-title"
            className="w-full max-w-lg rounded-2xl border border-[#E8DCD1] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#8B624B]">
                  Call details
                </p>
                <h3
                  id="call-details-title"
                  className="mt-2 text-lg font-semibold text-[#443832]"
                >
                  {selectedCall.business}
                </h3>
                <p className="mt-1 text-xs text-[#79685D]">
                  {selectedCall.contact}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCall(null)}
                aria-label="Close call details"
                className="rounded-lg px-3 py-2 text-sm text-[#79685D] hover:bg-[#F1E6DC]"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F5EEE8] p-3">
                <p className="text-xs text-[#79685D]">Date</p>
                <p className="mt-1 text-sm font-medium text-[#443832]">
                  {selectedCall.date}
                </p>
              </div>

              <div className="rounded-xl bg-[#F5EEE8] p-3">
                <p className="text-xs text-[#79685D]">Duration</p>
                <p className="mt-1 text-sm font-medium text-[#443832]">
                  {selectedCall.duration}
                </p>
              </div>

              <div className="rounded-xl bg-[#F5EEE8] p-3">
                <p className="text-xs text-[#79685D]">Outcome</p>
                <p className="mt-1 text-sm font-medium text-[#443832]">
                  {selectedCall.outcome}
                </p>
              </div>

              <div className="rounded-xl bg-[#F5EEE8] p-3">
                <p className="text-xs text-[#79685D]">Handled by</p>
                <p className="mt-1 text-sm font-medium text-[#443832]">
                  {selectedCall.handledBy}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <h4 className="text-sm font-semibold text-[#443832]">
                Call Summary
              </h4>
              <p className="mt-2 rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] p-4 text-sm leading-6 text-[#79685D]">
                {selectedCall.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedCall(null)}
              className="mt-6 w-full rounded-xl bg-[#8B624B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#744F3D]"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* Information Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E8DCD1] bg-[#F1E6DC]/60 p-5">
        <FileText size={18} className="mt-0.5 shrink-0 text-[#8B624B]" />
        <div>
          <h4 className="text-sm font-semibold text-[#443832]">
            Call record management
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#79685D]">
            In the backend implementation, call records can store permitted
            call metadata, transcripts, AI-generated summaries and outcomes.
            Recording and transcription must follow applicable consent,
            privacy and retention requirements.
          </p>
        </div>
      </div>

    </div>
  );
}
