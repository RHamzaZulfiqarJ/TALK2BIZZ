import { CalendarDays, Clock3, PhoneCall } from "lucide-react";

import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";

/** Built in module M10 (Follow-ups & meetings), see docs/modules.md. */
export default function SchedulePage() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader title="Callbacks and tasks" description="Due, overdue and upcoming follow-ups." />
        <EmptyState
          icon={<PhoneCall className="size-[18px]" aria-hidden />}
          title="No follow-ups yet"
          description="Callbacks agreed on a call and tasks you add will be listed here (module M10)."
        />
      </Card>
      <Card>
        <CardHeader title="Meetings" description="Confirmed and proposed meetings with businesses." />
        <EmptyState
          icon={<CalendarDays className="size-[18px]" aria-hidden />}
          title="No meetings booked"
          description="Meetings booked after a call will appear here, with overlap checks (module M10)."
        />
      </Card>
      <p className="flex items-center gap-2 text-xs text-muted-foreground lg:col-span-2">
        <Clock3 className="size-3.5" aria-hidden /> Times are shown in Pakistan time (PKT).
      </p>
    </div>
  );
}
