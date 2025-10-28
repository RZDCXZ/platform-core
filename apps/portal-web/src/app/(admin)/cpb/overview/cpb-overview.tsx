"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { CharRank } from "./char-rank";
import { CharStats } from "./char-stats";
import { DailyTimeline } from "./daily-timeline";
import { HourlyTimeline } from "./hourly-timeline";
import { WeeklyTimeline } from "./weekly-timeline";

interface TabItem {
  label: string;
  value: string;
  children: ReactNode;
}

const tabItems: TabItem[] = [
  {
    label: "每日报告",
    value: "daily-timeline",
    children: <DailyTimeline />,
  },
  {
    label: "每周报告",
    value: "weekly-timeline",
    children: <WeeklyTimeline />,
  },
  {
    label: "角色热度排名",
    value: "char-rank",
    children: <CharRank />,
  },
  {
    label: "角色每日活跃度",
    value: "char-stats",
    children: <CharStats />,
  },
  {
    label: "活跃度时序图",
    value: "hourly-timeline",
    children: <HourlyTimeline />,
  },
];

export function CpbOverview() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentTab = searchParams?.get("tab") || "daily-timeline";

  const handleTabChange = (tabValue: string) => {
    const params = new URLSearchParams(searchParams || "");
    params.set("tab", tabValue);
    router.push(`/cpb/overview?${params.toString()}`);
  };

  return (
    <>
      <Tabs
        className="bg-card !h-10 !min-h-10 justify-center overflow-hidden rounded-lg !px-4 shadow-sm"
        value={currentTab}
        onValueChange={handleTabChange}
      >
        <TabsList className="bg-card !p-0">
          {tabItems.map((tab) => (
            <TabsTrigger
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm font-medium !shadow-none"
              key={tab.value}
              value={tab.value}
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <Card className="flex grow flex-col overflow-hidden !rounded-none border-none !py-0 shadow-sm">
        {tabItems.find((item) => item.value === currentTab)?.children}
      </Card>
    </>
  );
}
