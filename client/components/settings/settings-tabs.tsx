"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, SlidersHorizontal, Users } from "lucide-react";

import { UsersPanel } from "@/components/settings/users-panel";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";

const TABS = ["users", "agents", "compliance"] as const;
type SettingsTab = (typeof TABS)[number];

function isSettingsTab(value: string | null): value is SettingsTab {
  return TABS.includes(value as SettingsTab);
}

/**
 * Settings sections. The open tab lives in the URL (?tab=agents), so a section
 * can be linked to and survives a reload.
 */
export function SettingsTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("tab");
  const tab: SettingsTab = isSettingsTab(requested) ? requested : "users";

  function changeTab(next: unknown) {
    if (!isSettingsTab(next as string) || next === tab) return;
    const params = new URLSearchParams(searchParams.toString());
    if (next === "users") params.delete("tab");
    else params.set("tab", next as string);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <Tabs value={tab} onValueChange={changeTab}>
      <TabsList label="Settings sections">
        <TabsTab value="users">
          <Users aria-hidden /> Users
        </TabsTab>
        <TabsTab value="agents">
          <SlidersHorizontal aria-hidden /> Agent configs
        </TabsTab>
        <TabsTab value="compliance">
          <ShieldCheck aria-hidden /> Compliance
        </TabsTab>
      </TabsList>

      <TabsPanel value="users">
        <UsersPanel />
      </TabsPanel>
      <TabsPanel value="agents">
        <ComingSoon
          icon={<SlidersHorizontal className="size-[18px]" aria-hidden />}
          title="Agent configs"
          module="M3"
          text="Persona, offer, price range, discount limit and opening notice for the calling agent."
        />
      </TabsPanel>
      <TabsPanel value="compliance">
        <ComingSoon
          icon={<ShieldCheck className="size-[18px]" aria-hidden />}
          title="Compliance"
          module="M13"
          text="The do-not-call list and how long call data is kept."
        />
      </TabsPanel>
    </Tabs>
  );
}

function ComingSoon({ icon, title, module, text }: { icon: ReactNode; title: string; module: string; text: string }) {
  return (
    <Card>
      <EmptyState icon={icon} title={title} description={`${text} Coming in module ${module}.`} />
    </Card>
  );
}
