"use client";

import { useId } from "react";
import type { SpecTabs } from "@/data/profile";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

interface SpecInspectorProps {
  slug: string;
  spec: SpecTabs;
}

const TAB_ITEMS: Array<{ id: keyof SpecTabs; label: string }> = [
  { id: "problem", label: "Problem" },
  { id: "architecture", label: "Architecture & Trade-off" },
  { id: "evaluation", label: "Eval / Result" },
  { id: "limitations", label: "Limits" },
];

export function SpecInspector({ slug, spec }: SpecInspectorProps) {
  const baseId = useId();

  return (
    <div className="border-t border-[var(--color-border)] pt-1.5">
      <Tabs defaultValue="problem" className="gap-0">
        <TabsList
          variant="line"
          aria-label="Case study specification inspector"
          className="-mx-1 px-1 pb-px overflow-x-auto flex-nowrap sm:flex-wrap sm:overflow-visible"
        >
          {TAB_ITEMS.map((tab) => (
            <TabsTrigger
              key={tab.id}
              id={`${baseId}-${slug}-tab-${tab.id}`}
              value={tab.id}
              className="focus-visible:outline-solid focus-visible:-outline-offset-2"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="pt-4 text-sm leading-relaxed text-[var(--color-ink)]">
          {TAB_ITEMS.map((tab) => (
            <TabsContent
              key={tab.id}
              id={`${baseId}-${slug}-panel-${tab.id}`}
              value={tab.id}
              keepMounted
              className="max-w-[58ch] text-pretty"
            >
              {spec[tab.id]}
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </div>
  );
}
