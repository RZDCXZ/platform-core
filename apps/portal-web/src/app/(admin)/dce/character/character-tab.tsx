"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useCharacter } from "./use-character";

interface TabItem {
  label: string;
  value: string;
}

const tabItems: TabItem[] = [
  {
    label: "基本信息",
    value: "base-info",
  },
  {
    label: "技术信息",
    value: "tech-info",
  },
  {
    label: "触发器信息",
    value: "trigger-info",
  },
  {
    label: "小塑像信息",
    value: "figurine-info",
  },
];

export function CharacterTab() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { skipNextScrollResetRef } = useCharacter();

  const currentTab = searchParams.get("tab") || "base-info";

  const handleTabChange = (tabValue: string) => {
    // 切换 tab 时设置跳过下一次滚动重置
    skipNextScrollResetRef.current = true;

    const params = new URLSearchParams(searchParams);
    params.set("tab", tabValue);
    router.push(`/dce/character?${params.toString()}`);
  };

  return (
    <Tabs
      className="bg-card !h-10 !min-h-10 justify-center overflow-hidden rounded-lg !px-4 shadow-sm"
      value={currentTab}
      onValueChange={handleTabChange}
    >
      <TabsList className="bg-card !p-0">
        {tabItems.map((tab) => (
          <TabsTrigger
            className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            key={tab.value}
            value={tab.value}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
