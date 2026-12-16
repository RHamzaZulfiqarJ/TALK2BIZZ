"use client";

import { useState } from "react";
import { Check, Clock3, MapPin, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, SampleDataNote, StatCard } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";

type ApprovalStatus = "Pending" | "Approved" | "Rejected";
type Filter = "All" | ApprovalStatus;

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

const SAMPLE_APPROVALS: Approval[] = [
  { id: 1, business: "Green Valley Foods", industry: "Food & Beverage", location: "Lahore", contact: "Business owner", reason: "First introduction call", requestedAt: "Today, 10:30", status: "Pending" },
  { id: 2, business: "Urban Spaces", industry: "Real Estate", location: "Islamabad", contact: "Managing director", reason: "Follow up on their interest in online bookings", requestedAt: "Today, 11:15", status: "Pending" },
  { id: 3, business: "TechNova Solutions", industry: "Technology", location: "Karachi", contact: "Operations manager", reason: "Introduce office automation services", requestedAt: "Yesterday, 15:45", status: "Approved" },
];

const STATUS_VALUE: Record<ApprovalStatus, string> = { Pending: "pending", Approved: "approved", Rejected: "rejected" };

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState(SAMPLE_APPROVALS);
  const [filter, setFilter] = useState<Filter>("All");
  const [rejecting, setRejecting] = useState<Approval | null>(null);
  const toast = useToast();

  const visible = approvals.filter((item) => filter === "All" || item.status === filter);
  const count = (status: ApprovalStatus) => approvals.filter((item) => item.status === status).length;

  function decide(id: number, status: ApprovalStatus) {
    setApprovals((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  function approve(item: Approval) {
    decide(item.id, "Approved");
    toast.success("Call approved", `${item.business} is now in the calling queue.`);
  }

  return (
    <div className="space-y-6">
      <SampleDataNote module="M7 Call approvals" />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Pending" value={count("Pending")} note="Waiting for a decision" />
        <StatCard label="Approved" value={count("Approved")} note="Ready to call" />
        <StatCard label="Rejected" value={count("Rejected")} note="Will not be called" />
      </section>

      <Segmented
        label="Filter approvals"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "All", label: "All", count: approvals.length },
          { value: "Pending", label: "Pending", count: count("Pending") },
          { value: "Approved", label: "Approved", count: count("Approved") },
          { value: "Rejected", label: "Rejected", count: count("Rejected") },
        ]}
      />

      <Card>
        {visible.length === 0 ? (
          <EmptyState title="Nothing here" description="No approval requests match this filter." />
        ) : (
          <ul className="divide-y">
            {visible.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-muted/30 md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{item.business}</p>
                    <StatusBadge value={STATUS_VALUE[item.status]} label={item.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.reason}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>{item.industry}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3" aria-hidden /> {item.location}
                    </span>
                    <span>{item.contact}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3" aria-hidden /> {item.requestedAt}
                    </span>
                  </p>
                </div>

                {item.status === "Pending" ? (
                  <div className="flex shrink-0 gap-2">
                    <Button variant="outline" size="lg" onClick={() => setRejecting(item)}>
                      <X /> Reject
                    </Button>
                    <Button size="lg" onClick={() => approve(item)}>
                      <Check /> Approve
                    </Button>
                  </div>
                ) : (
                  <Button variant="ghost" size="lg" onClick={() => decide(item.id, "Pending")} className="shrink-0 text-muted-foreground">
                    Undo
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={rejecting !== null}
        onOpenChange={(open) => !open && setRejecting(null)}
        title={`Reject the call to ${rejecting?.business ?? "this business"}?`}
        description="The business will not be called. You can request a new approval later."
        confirmLabel="Reject call"
        tone="danger"
        onConfirm={() => {
          if (!rejecting) return;
          decide(rejecting.id, "Rejected");
          toast.info("Call rejected", rejecting.business);
        }}
      />
    </div>
  );
}
