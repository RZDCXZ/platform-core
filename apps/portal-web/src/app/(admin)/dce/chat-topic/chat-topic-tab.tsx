"use client";

import { usePathname, useRouter } from "next/navigation";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { routes } from "@/lib/route";

interface TabItem {
  label: string;
  url: string;
}
const tabItems: TabItem[] = [
  {
    label: "基本信息",
    url: routes.apps.dce.chatTopic.baseInfo.path,
  },
  {
    label: "技术信息",
    url: routes.apps.dce.chatTopic.techInfo.path,
  },
  {
    label: "触发器信息",
    url: routes.apps.dce.chatTopic.triggerInfo.path,
  },
];

export default function ChatTopicTab() {
  const pathname = usePathname();
  const router = useRouter();
  const handleTabChange = (url: string) => {
    router.push(url);
  };
  return (
    <Tabs
      className="bg-card h-10 min-h-10 justify-center overflow-hidden rounded-lg border px-4 shadow-sm"
      value={pathname || routes.apps.dce.character.baseInfo.path}
      onValueChange={handleTabChange}
    >
      <TabsList className="bg-card p-0">
        {tabItems.map((tab) => (
          <TabsTrigger
            className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 w-22 h-10 cursor-pointer px-4 text-sm !shadow-none"
            key={tab.url}
            value={tab.url}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
