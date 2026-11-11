
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Bot,
  User,
  Mic,
  Activity,
  AlertCircle,
  ArrowRight,
  Building2,
  MoreHorizontal,
  Headset,
} from "lucide-react";

type CallStatus = "Ready" | "Calling" | "Completed" | "On Hold";

interface CallLead {
  id: number;
  business: string;
  contact: string;
  location: string;
  purpose: string;
  status: CallStatus;
}

const initialQueue: CallLead[] = [
  {
    id: 1,
    business: "TechNova Solutions",
    contact: "Operations Manager",
    location: "Karachi, Pakistan",
    purpose: "Introduce business automation services",
    status: "Ready",
  },
  {
    id: 2,
    business: "Digital Edge Agency",
    contact: "Business Owner",
    location: "Lahore, Pakistan",
    purpose: "Discuss potential collaboration",
    status: "Ready",
  },
  {
    id: 3,
    business: "Urban Spaces",
    contact: "Managing Director",
    location: "Islamabad, Pakistan",
    purpose: "Discuss business solutions",
    status: "Completed",
  },
];

export default function CallingPage() {
  const [queue, setQueue] = useState(initialQueue);
  const [activeCallId, setActiveCallId] = useState<number | null>(null);
  const [humanTakeover, setHumanTakeover] = useState(false);

  const activeCall = queue.find((lead) => lead.id === activeCallId);

  const readyCount = queue.filter(
    (lead) => lead.status === "Ready"
  ).length;

  const completedCount = queue.filter(
    (lead) => lead.status === "Completed"
  ).length;

  const startCall = (id: number) => {
    const lead = queue.find((item) => item.id === id);

    if (!lead || lead.status !== "Ready" || activeCallId !== null) return;

    setQueue((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status: "Calling" } : item
      )
    );

    setActiveCallId(id);
    setHumanTakeover(false);
  };

  const endCall = () => {
    if (activeCallId === null) return;

    setQueue((current) =>
      current.map((item) =>
        item.id === activeCallId
          ? { ...item, status: "Completed" }
          : item
      )
    );

    setActiveCallId(null);
    setHumanTakeover(false);
  };

  const toggleTakeover = () => {
    if (activeCallId === null) return;
    setHumanTakeover((current) => !current);
  };

  const stats = [
    {
      label: "Ready to Call",
      value: readyCount,
      icon: Clock,
      detail: "Approved leads in queue",
    },
    {
      label: "Completed Calls",
      value: completedCount,
      icon: CheckCircle2,
      detail: "Calls completed",
    },
    {
      label: "Active Call",
      value: activeCallId !== null ? 1 : 0,
      icon: PhoneCall,
      detail: "Current calling session",
    },
  ];

  return (
    <div className="space-y-7">

      {/* Page Introduction */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-[#443832]">
            AI Voice Operations
          </h2>
          <p className="mt-1 text-sm text-[#79685D]">
            Monitor approved outreach and manage calling operations.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E8DCD1] bg-white px-4 py-2.5">
          <span className="h-2 w-2 rounded-full bg-[#C18B68]" />
          <span className="text-xs font-medium text-[#79685D]">
            Demo workspace
          </span>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E8DCD1] bg-[#F1E6DC]/70 p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B624B]">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#443832]">
            Human-supervised calling
          </h3>
          <p className="mt-1 text-xs leading-5 text-[#79685D]">
            Only individually approved calls should enter the calling
            workflow. Do-not-call restrictions must always be respected,
            and an administrator must be able to take over when needed.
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

      {/* Main Calling Workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Active Call Panel */}
        <section className="overflow-hidden rounded-2xl border border-[#E8DCD1] bg-white shadow-sm xl:col-span-2">

          <div className="flex items-center justify-between border-b border-[#E8DCD1] p-5">
            <div>
              <h3 className="font-semibold text-[#443832]">
                Calling Workspace
              </h3>
              <p className="mt-1 text-xs text-[#79685D]">
                Current AI voice session
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                activeCall
                  ? "bg-green-50 text-green-700"
                  : "bg-[#F1E6DC] text-[#8B624B]"
              }`}
            >
              {activeCall ? "SESSION ACTIVE" : "STANDBY"}
            </span>
          </div>

          <div className="p-6">

            {activeCall ? (
              <div className="space-y-6">

                <div className="flex flex-col items-center text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F1E6DC] text-[#8B624B]">
                    <PhoneCall size={32} />
                  </div>

                  <h3 className="mt-4 text-xl font-semibold text-[#443832]">
                    {activeCall.business}
                  </h3>

                  <p className="mt-1 text-sm text-[#79685D]">
                    {activeCall.contact}
                  </p>

                  <div className="mt-4 flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                    <Activity size={14} />
                    Demo call in progress
                  </div>
                </div>

                <div className="rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8B624B]">
                    Call purpose
                  </p>
                  <p className="mt-2 text-sm text-[#443832]">
                    {activeCall.purpose}
                  </p>
                </div>

                {humanTakeover && (
                  <div className="flex items-start gap-3 rounded-xl border border-[#C18B68] bg-[#F1E6DC]/70 p-4">
                    <Headset size={19} className="shrink-0 text-[#8B624B]" />
                    <div>
                      <p className="text-sm font-semibold text-[#443832]">
                        Human takeover requested
                      </p>
                      <p className="mt-1 text-xs text-[#79685D]">
                        Demo state: an administrator has requested control
                        of this call. A real implementation must connect
                        this action to the voice provider.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={toggleTakeover}
                    className="flex items-center gap-2 rounded-xl border border-[#E8DCD1] bg-white px-5 py-3 text-sm font-semibold text-[#8B624B] transition hover:bg-[#F1E6DC]"
                  >
                    <Headset size={17} />
                    {humanTakeover ? "Cancel Takeover" : "Human Takeover"}
                  </button>

                  <button
                    type="button"
                    onClick={endCall}
                    className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                  >
                    <PhoneOff size={17} />
                    End Demo Call
                  </button>
                </div>

              </div>
            ) : (
              <div className="flex min-h-[310px] flex-col items-center justify-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F1E6DC] text-[#8B624B]">
                  <Bot size={34} />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-[#443832]">
                  AI Voice Agent is on standby
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-[#79685D]">
                  Select an approved lead from the calling queue to start
                  a demonstration session.
                </p>

                <div className="mt-5 flex items-center gap-2 text-xs text-[#79685D]">
                  <ShieldCheck size={15} className="text-[#8B624B]" />
                  Individual call approval required
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Agent Status */}
        <section className="rounded-2xl border border-[#E8DCD1] bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-[#443832]">
            Voice Agent Status
          </h3>
          <p className="mt-1 text-xs text-[#79685D]">
            AI agent overview
          </p>

          <div className="mt-6 flex items-center gap-3 rounded-xl bg-[#F5EEE8] p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#8B624B]">
              <Bot size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#443832]">
                AI Voice Agent
              </p>
              <p className="mt-1 text-xs text-[#79685D]">
                {activeCall ? "Demo session active" : "Waiting for a call"}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#79685D]">Agent mode</span>
              <span className="font-medium text-[#443832]">
                {humanTakeover ? "Human control requested" : "AI assisted"}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#79685D]">Current session</span>
              <span className="font-medium text-[#443832]">
                {activeCall ? "Active" : "None"}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#79685D]">Human supervision</span>
              <span className="flex items-center gap-1.5 font-medium text-green-700">
                <CheckCircle2 size={14} />
                Enabled
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#E8DCD1] p-4">
            <div className="flex items-center gap-2">
              <Mic size={16} className="text-[#8B624B]" />
              <p className="text-xs font-semibold text-[#443832]">
                Voice processing
              </p>
            </div>
            <p className="mt-2 text-xs leading-5 text-[#79685D]">
              Real-time audio, transcription and provider connectivity
              will be integrated in the backend phase.
            </p>
          </div>
        </section>
      </div>

      {/* Approved Calling Queue */}
      <section className="overflow-hidden rounded-2xl border border-[#E8DCD1] bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-3 border-b border-[#E8DCD1] p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-[#443832]">
              Approved Calling Queue
            </h3>
            <p className="mt-1 text-xs text-[#79685D]">
              Demonstration records of individually approved calls.
            </p>
          </div>

          <Link
            href="/Dashboard/approvals"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#8B624B] hover:text-[#C18B68]"
          >
            Approval Center
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="divide-y divide-[#F0E7DF]">
          {queue.map((lead) => (
            <div
              key={lead.id}
              className="flex flex-col justify-between gap-4 p-5 transition hover:bg-[#FAF8F5] sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E6DC] text-[#8B624B]">
                  <Building2 size={18} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#443832]">
                    {lead.business}
                  </p>
                  <p className="mt-1 text-xs text-[#79685D]">
                    {lead.contact}
                  </p>
                  <p className="mt-2 text-xs text-[#79685D]">
                    {lead.location}
                  </p>
                  <p className="mt-2 max-w-lg text-xs leading-5 text-[#79685D]">
                    {lead.purpose}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                <span
                  className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                    lead.status === "Ready"
                      ? "bg-green-50 text-green-700"
                      : lead.status === "Calling"
                      ? "bg-blue-50 text-blue-700"
                      : "bg-[#F1E6DC] text-[#8B624B]"
                  }`}
                >
                  {lead.status}
                </span>

                {lead.status === "Ready" && (
                  <button
                    type="button"
                    disabled={activeCallId !== null}
                    onClick={() => startCall(lead.id)}
                    className="flex items-center gap-2 rounded-xl bg-[#8B624B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#744F3D] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Phone size={14} />
                    Start Demo
                  </button>
                )}

                {lead.status === "Calling" && (
                  <span className="text-xs font-medium text-blue-700">
                    In progress
                  </span>
                )}

                {lead.status === "Completed" && (
                  <span className="text-xs text-[#79685D]">
                    Finished
                  </span>
                )}

                <button
                  type="button"
                  aria-label={`More options for ${lead.business}`}
                  className="rounded-lg p-2 text-[#79685D] hover:bg-[#F1E6DC]"
                >
                  <MoreHorizontal size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E8DCD1] bg-white p-5">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#8B624B]" />
        <div>
          <h4 className="text-sm font-semibold text-[#443832]">
            Prototype limitation
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#79685D]">
            This page uses sample data and simulated call states. It does
            not place real calls, connect to a voice provider, process audio,
            or perform an actual human handoff. Only backend-integrated,
            individually approved and DNC-checked calls should be executable.
          </p>
        </div>
      </div>

    </div>
  );
}
