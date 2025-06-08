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
    url: routes.apps.dce.voice.baseInfo.path,
  },
  {
    label: "技术信息",
    url: routes.apps.dce.voice.techInfo.path,
  },
];

export function VoiceTab() {
  const pathname = usePathname();
  const router = useRouter();

  const handelTabChange = (url: string) => {
    router.push(url);
  };

  return (
    <Tabs
      className="bg-card h-10 min-h-10 justify-center overflow-hidden rounded-lg border px-4 shadow-sm"
      value={pathname || routes.apps.dce.voice.baseInfo.path}
      onValueChange={handelTabChange}
    >
      <TabsList className="bg-card p-0">
        {tabItems.map((tab) => (
          <TabsTrigger
            className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 w-22 h-10 cursor-pointer px-4 text-sm !shadow-none"
            value={tab.url}
            key={tab.url}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
