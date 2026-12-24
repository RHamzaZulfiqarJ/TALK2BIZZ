/**
 * Display colour ("tone") and label for status values from
 * docs/database/data-dictionary.md. One map for every list, so a value looks
 * the same on every page. Add new values here when the data dictionary changes.
 */

export type Tone = "neutral" | "info" | "progress" | "success" | "warning" | "danger" | "muted";

const TONES: Record<string, Tone> = {
  // businesses.lead_status
  discovered: "neutral",
  analysed: "info",
  shortlisted: "info",
  rejected: "muted",
  approved_for_calling: "progress",
  contacted: "progress",
  callback_scheduled: "warning",
  qualified: "success",
  meeting_booked: "success",
  not_interested: "muted",
  do_not_contact: "danger",
  closed: "muted",

  // contacts.consent_status
  unknown: "neutral",
  consented: "success",
  declined: "muted",
  withdrawn: "danger",

  // searches, analyses, approvals, calls, follow-ups, meetings
  pending: "warning",
  running: "progress",
  completed: "success",
  failed: "danger",
  approved: "success",
  expired: "muted",
  revoked: "danger",
  used: "muted",
  queued: "neutral",
  ringing: "progress",
  in_progress: "progress",
  no_answer: "muted",
  busy: "warning",
  cancelled: "muted",
  open: "warning",
  done: "success",
  proposed: "info",
  confirmed: "success",

  // calls.outcome
  interested: "success",
  callback: "warning",
  unclear: "neutral",

  // users.role
  admin: "info",
  operator: "neutral",

  // users.is_active (shown as a status)
  active: "success",
  deactivated: "muted",
};

/** Words that keep their own capitalisation in labels. */
const SPECIAL_WORDS: Record<string, string> = { ai: "AI", sip: "SIP", dnc: "DNC" };

export function statusTone(value: string): Tone {
  return TONES[value] ?? "neutral";
}

/** "approved_for_calling" -> "Approved for calling" */
export function statusLabel(value: string): string {
  const words = value.split("_").map((word) => SPECIAL_WORDS[word] ?? word);
  const sentence = words.join(" ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
