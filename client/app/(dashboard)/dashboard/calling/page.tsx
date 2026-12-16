"use client";

import { useEffect, useState } from "react";
import { Headset, MapPin, Phone, PhoneOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, SampleDataNote, StatCard } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type CallStatus = "Ready" | "Calling" | "Completed";

interface QueuedCall {
  id: number;
  business: string;
  contact: string;
  location: string;
  purpose: string;
  status: CallStatus;
}

const SAMPLE_QUEUE: QueuedCall[] = [
  { id: 1, business: "TechNova Solutions", contact: "Operations manager", location: "Karachi", purpose: "Introduce office automation services", status: "Ready" },
  { id: 2, business: "Digital Edge Agency", contact: "Business owner", location: "Lahore", purpose: "Discuss a possible collaboration", status: "Ready" },
  { id: 3, business: "Urban Spaces", contact: "Managing director", location: "Islamabad", purpose: "Follow up on online bookings", status: "Completed" },
];

const STATUS_VALUE: Record<CallStatus, string> = { Ready: "queued", Calling: "in_progress", Completed: "completed" };

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function CallingPage() {
  const [queue, setQueue] = useState(SAMPLE_QUEUE);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [takeover, setTakeover] = useState(false);
  const toast = useToast();

  const active = queue.find((item) => item.id === activeId);

  // Call timer: counts seconds while a call is active.
  useEffect(() => {
    if (activeId === null) return;
    const timer = window.setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(timer);
  }, [activeId]);

  function setStatus(id: number, status: CallStatus) {
    setQueue((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  function startCall(item: QueuedCall) {
    if (activeId !== null || item.status !== "Ready") return;
    setStatus(item.id, "Calling");
    setActiveId(item.id);
    setElapsed(0);
    setTakeover(false);
  }

  function endCall() {
    if (!active) return;
    setStatus(active.id, "Completed");
    toast.success("Call ended", `${active.business} · ${formatDuration(elapsed)}`);
    setActiveId(null);
    setTakeover(false);
  }

  const ready = queue.filter((item) => item.status === "Ready").length;
  const completed = queue.filter((item) => item.status === "Completed").length;

  return (
    <div className="space-y-6">
      <SampleDataNote module="M8 Calling" />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Ready to call" value={ready} note="Approved and waiting" />
        <StatCard label="In progress" value={active ? 1 : 0} note="One call at a time" />
        <StatCard label="Completed" value={completed} note="Finished today" />
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="Current call"
            description={active ? `${active.contact} · ${active.location}` : "Start a call from the queue."}
            action={
              active && (
                <span className="inline-flex items-center gap-2 font-mono text-sm tabular-nums">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                    <span className="relative inline-flex size-2 rounded-full bg-success" />
                  </span>
                  {formatDuration(elapsed)}
                </span>
              )
            }
          />
          {active ? (
            <CardContent className="space-y-5 animate-fade-in">
              <div>
                <p className="text-lg font-semibold tracking-tight">{active.business}</p>
                <p className="mt-1 text-sm text-muted-foreground">{active.purpose}</p>
              </div>

              <div className="rounded-lg border border-dashed bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground">
                The live transcript appears here once the call console is built (M8).
              </div>

              <div className="flex flex-col gap-3 rounded-lg border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">{takeover ? "You are speaking" : "Agent is speaking"}</p>
                  <p className="text-xs text-muted-foreground">
                    {takeover ? "The agent is paused until you hand back." : "Take over at any time."}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={takeover}
                  aria-label="Take over the call"
                  onClick={() => setTakeover((value) => !value)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
                    takeover ? "border-foreground bg-foreground" : "bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "inline-block size-5 rounded-full bg-background shadow-sm transition-transform duration-200",
                      takeover ? "translate-x-[22px]" : "translate-x-0.5",
                    )}
                  />
                </button>
              </div>

              <Button variant="destructive" size="lg" onClick={endCall} className="w-full">
                <PhoneOff /> End call
              </Button>
            </CardContent>
          ) : (
            <EmptyState
              icon={<Headset className="size-[18px]" aria-hidden />}
              title="No call in progress"
              description="Only approved businesses appear in the queue. Calls start one at a time."
            />
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Queue" description="Approved calls, oldest first." />
          <ul className="divide-y">
            {queue.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.business}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3" aria-hidden /> {item.location}
                  </p>
                </div>
                {item.status === "Ready" ? (
                  <Button size="sm" variant="outline" disabled={activeId !== null} onClick={() => startCall(item)}>
                    <Phone /> Call
                  </Button>
                ) : (
                  <StatusBadge value={STATUS_VALUE[item.status]} label={item.status === "Calling" ? "On call" : item.status} />
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
