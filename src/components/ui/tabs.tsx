"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
        className
      )}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "group/tabs-list flex flex-wrap items-center text-[var(--color-muted)]",
  {
    variants: {
      variant: {
        default:
          "w-fit gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1",
        line: "gap-1 border-b border-[var(--color-border)] bg-transparent",
      },
    },
    defaultVariants: {
      variant: "line",
    },
  }
);

function TabsList({
  className,
  variant = "line",
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "ui-interactive relative inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-2.5 py-2 font-mono text-xs cursor-pointer outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] disabled:pointer-events-none disabled:opacity-50",
        "group-data-[variant=line]/tabs-list:-mb-px group-data-[variant=line]/tabs-list:border-b-2 group-data-[variant=line]/tabs-list:border-transparent group-data-[variant=line]/tabs-list:text-[var(--color-muted)] group-data-[variant=line]/tabs-list:hover:text-[var(--color-ink)] group-data-[variant=line]/tabs-list:data-[active]:border-[var(--color-accent)] group-data-[variant=line]/tabs-list:data-[active]:font-semibold group-data-[variant=line]/tabs-list:data-[active]:text-[var(--color-accent)]",
        "group-data-[variant=default]/tabs-list:rounded-md group-data-[variant=default]/tabs-list:px-2.5 group-data-[variant=default]/tabs-list:py-1 group-data-[variant=default]/tabs-list:text-[var(--color-muted)] group-data-[variant=default]/tabs-list:hover:text-[var(--color-ink)] group-data-[variant=default]/tabs-list:data-[active]:bg-[var(--color-surface)] group-data-[variant=default]/tabs-list:data-[active]:text-[var(--color-ink)]",
        className
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
