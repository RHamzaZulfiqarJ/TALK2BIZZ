import { CalendarDays } from "lucide-react";

import { EmptyState } from "@/components/ui/states";

/** Built in module M10 (Follow-ups & meetings), see docs/modules.md. */
export default function SchedulePage() {
  return (
    <div className="rounded-2xl border border-[#E8DCD1] bg-white">
      <EmptyState
        icon={<CalendarDays size={20} aria-hidden />}
        title="Schedule is not built yet"
        description="Callbacks, follow-up tasks and meetings will appear here once module M10 (Follow-ups & meetings) is built."
      />
    </div>
  );
}
