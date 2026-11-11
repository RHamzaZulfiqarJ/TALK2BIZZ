
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Phone,
  Building2,
  MapPin,
  AlertTriangle,
  ArrowRight,
  UserCheck,
  Info,
} from "lucide-react";

type ApprovalStatus = "Pending" | "Approved" | "Rejected";

interface Approval {
  id: number;
  business: string;
  industry: string;
  location: string;
  contact: string;
  reason: string;
  requestedAt: string;
  status: ApprovalStatus;
}

const initialApprovals: Approval[] = [
  {
    id: 1,
    business: "Green Valley Foods",
    industry: "Food & Beverage",
    location: "Lahore, Pakistan",
    contact: "Business Owner",
    reason: "Initial sales outreach",
    requestedAt: "Today, 10:30 AM",
    status: "Pending",
  },
  {
    id: 2,
    business: "Urban Spaces",
    industry: "Real Estate",
    location: "Islamabad, Pakistan",
    contact: "Managing Director",
    reason: "Discuss potential business collaboration",
    requestedAt: "Today, 11:15 AM",
    status: "Pending",
  },
  {
    id: 3,
    business: "TechNova Solutions",
    industry: "Technology",
    location: "Karachi, Pakistan",
    contact: "Operations Manager",
    reason: "Introduce business automation services",
    requestedAt: "Yesterday, 3:45 PM",
    status: "Approved",
  },
];

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState(initialApprovals);
  const [filter, setFilter] = useState("All");

  const updateApproval = (
    id: number,
    status: "Approved" | "Rejected"
  ) => {
    setApprovals((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  };

  const pendingCount = approvals.filter(
    (item) => item.status === "Pending"
  ).length;

  const approvedCount = approvals.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejectedCount = approvals.filter(
    (item) => item.status === "Rejected"
  ).length;

  const visibleApprovals = approvals.filter(
    (item) => filter === "All" || item.status === filter
  );

  const stats = [
    {
      label: "Pending Review",
      value: pendingCount,
      icon: Clock,
      color: "text-[#A36C35]",
      bg: "bg-[#F8EEDF]",
    },
    {
      label: "Approved",
      value: approvedCount,
      icon: CheckCircle2,
      color: "text-green-700",
      bg: "bg-green-50",
    },
    {
      label: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="space-y-7">

      {/* Introduction */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-[#443832]">
            Approval Center
          </h2>
          <p className="mt-1 text-sm text-[#79685D]">
            Review AI-proposed actions and decide what can proceed.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E8DCD1] bg-white px-4 py-2.5">
          <ShieldCheck size={17} className="text-[#8B624B]" />
          <span className="text-sm font-medium text-[#443832]">
            Human supervision enabled
          </span>
        </div>
      </div>

      {/* Safety Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E8DCD1] bg-[#F1E6DC]/70 p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B624B]">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#443832]">
            Your approval is required before every outbound call
          </h3>
          <p className="mt-1 text-xs leading-5 text-[#79685D]">
            AI agents can identify potential businesses and prepare outreach
            requests. No call should proceed until an administrator explicitly
            approves that individual call.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E8DCD1] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                  <Icon size={19} />
                </div>
                <span className="text-xs text-[#79685D]">
                  Approval records
                </span>
              </div>
              <p className="mt-5 text-2xl font-semibold text-[#443832]">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-[#79685D]">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Approval Requests */}
      <section className="overflow-hidden rounded-2xl border border-[#E8DCD1] bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-4 border-b border-[#E8DCD1] p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-[#443832]">
              Call Authorization Requests
            </h3>
            <p className="mt-1 text-xs text-[#79685D]">
              Review each request before authorizing an AI voice call.
            </p>
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#443832] outline-none focus:border-[#C18B68]"
          >
            <option value="All">All Requests</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="divide-y divide-[#F0E7DF]">
          {visibleApprovals.map((item) => (
            <div key={item.id} className="p-5 transition hover:bg-[#FAF8F5]">

              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">

                {/* Business Details */}
                <div className="flex gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E6DC] text-[#8B624B]">
                    <Building2 size={20} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-semibold text-[#443832]">
                        {item.business}
                      </h4>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          item.status === "Pending"
                            ? "bg-[#F8EEDF] text-[#A36C35]"
                            : item.status === "Approved"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#79685D]">
                      {item.industry}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#79685D]">
                      <span className="flex items-center gap-1.5">
                        <UserCheck size={13} />
                        {item.contact}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin size={13} />
                        {item.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} />
                        {item.requestedAt}
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl bg-[#F5EEE8] p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8B624B]">
                        Proposed call purpose
                      </p>
                      <p className="mt-1 text-xs text-[#443832]">
                        {item.reason}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">
                  {item.status === "Pending" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => updateApproval(item.id, "Rejected")}
                        className="flex items-center gap-2 rounded-xl border border-[#E8DCD1] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#79685D] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <XCircle size={15} />
                        Reject
                      </button>

                      <button
                        type="button"
                        onClick={() => updateApproval(item.id, "Approved")}
                        className="flex items-center gap-2 rounded-xl bg-[#8B624B] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#744F3D]"
                      >
                        <CheckCircle2 size={15} />
                        Approve Call
                      </button>
                    </>
                  ) : (
                    <span className="flex items-center gap-2 text-xs font-medium text-[#79685D]">
                      <CheckCircle2 size={15} />
                      Decision recorded locally
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {visibleApprovals.length === 0 && (
            <div className="px-5 py-14 text-center">
              <ShieldCheck
                size={28}
                className="mx-auto text-[#C18B68]"
              />
              <p className="mt-3 text-sm font-semibold text-[#443832]">
                No approval requests found
              </p>
              <p className="mt-1 text-xs text-[#79685D]">
                There are no requests matching this filter.
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-[#E8DCD1] px-5 py-3">
          <p className="text-xs text-[#79685D]">
            Showing {visibleApprovals.length} of {approvals.length} requests
          </p>
        </div>
      </section>

      {/* Workflow Guidance */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

        <div className="rounded-2xl border border-[#E8DCD1] bg-white p-5">
          <div className="flex items-center gap-2">
            <Info size={17} className="text-[#8B624B]" />
            <h3 className="text-sm font-semibold text-[#443832]">
              Approval workflow
            </h3>
          </div>

          <div className="mt-5 space-y-4">
            {[
              "AI identifies and analyzes potential businesses.",
              "Administrator reviews the lead and proposed outreach.",
              "Administrator approves or rejects the individual call.",
              "Only approved calls can proceed to the calling workflow.",
            ].map((step, index) => (
              <div key={step} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F1E6DC] text-xs font-semibold text-[#8B624B]">
                  {index + 1}
                </span>
                <p className="pt-1 text-xs leading-5 text-[#79685D]">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8DCD1] bg-white p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle size={17} className="text-[#A36C35]" />
            <h3 className="text-sm font-semibold text-[#443832]">
              Important safeguards
            </h3>
          </div>

          <ul className="mt-5 space-y-3 text-xs leading-5 text-[#79685D]">
            <li>• Lead selection does not automatically authorize a call.</li>
            <li>• Do-not-call records must block outbound calling.</li>
            <li>• Rejected requests must not enter the calling queue.</li>
            <li>• Human takeover should remain available during calls.</li>
          </ul>

          <Link
            href="/Dashboard/calling"
            className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#8B624B] hover:text-[#C18B68]"
          >
            View calling workspace
            <ArrowRight size={14} />
          </Link>
        </div>

      </div>
    </div>
  );
}
