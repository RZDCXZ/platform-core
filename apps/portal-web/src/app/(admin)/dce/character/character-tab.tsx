"use client";

import Link from "next/link";

import { routes } from "@/lib/route";

import { usePathname } from "next/navigation";

interface TabItem {
  label: string;
  url: string;
}
const tabItems: TabItem[] = [
  {
    label: "基本信息",
    url: routes.apps.dce.character.baseInfo.path,
  },
  {
    label: "技术信息",
    url: routes.apps.dce.character.techInfo.path,
  },
  {
    label: "触发器信息",
    url: routes.apps.dce.character.triggerInfo.path,
  },
];

export default function CharacterTab() {
  const pathname = usePathname();

  return (
    <div className="flex gap-8 items-start text-[14px] leading-6">
      {tabItems.map((tab) => (
        <Link
          className={tab.url === pathname ? "text-[#1677FF] underline" : ""}
          href={tab.url}
          key={tab.url}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
