"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useChatTopic } from "./use-chat-topic";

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
];

export function ChatTopicTab() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { skipNextScrollResetRef } = useChatTopic();
  const currentTab = searchParams.get("tab") || "base-info";

  const handleTabChange = (value: string) => {
    // 切换 tab 时设置跳过下一次滚动重置
    skipNextScrollResetRef.current = true;

    const params = new URLSearchParams(searchParams);
    params.set("tab", value);
    router.push(`?${params.toString()}`);
  };

  return (
    <Tabs
      className="bg-card h-10 min-h-10 justify-center overflow-hidden rounded-lg px-4 shadow-sm"
      value={currentTab}
      onValueChange={handleTabChange}
    >
      <TabsList className="bg-card p-0">
        {tabItems.map((tab) => (
          <TabsTrigger
            className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 w-22 h-10 cursor-pointer px-4 text-sm !shadow-none"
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
