/** Display formatting shared across pages. */

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** "2026-12-23T10:00:00Z" -> "23 Dec 2026". Returns "-" for a missing or bad value. */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : DATE.format(date);
}

/** "Hamza", "Zulfiqar" -> "HZ" */
export function initials(first: string, last: string): string {
  return `${first.trim().charAt(0)}${last.trim().charAt(0)}`.toUpperCase() || "?";
}

const NUMBER = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** 20000, 60000 -> "PKR 20,000 - 60,000". One amount when both are equal. */
export function formatPkrRange(min: number, max: number): string {
  return min === max ? `PKR ${NUMBER.format(min)}` : `PKR ${NUMBER.format(min)} - ${NUMBER.format(max)}`;
}

/** 12.5 -> "12.5%" */
export function formatPercent(value: number): string {
  return `${NUMBER.format(value)}%`;
}
