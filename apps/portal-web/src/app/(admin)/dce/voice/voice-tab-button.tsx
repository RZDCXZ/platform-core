"use client";

import { PermissionGuard } from "@/components/permission-guard";
import { permissions, routes } from "@/lib/route";
import { Button } from "@repo/ui/button";
import { Plus } from "@repo/ui/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function VoiceAddButton({
  createRef,
}: {
  createRef: React.RefObject<HTMLDialogElement>;
}) {
  return (
    <div className="flex justify-end flex-none">
      <PermissionGuard requiredPermissions={[permissions.dce.create]}>
        <Button
          className="!no-underline "
          onClick={() => createRef.current?.showModal()}
          startIcon={<Plus size={16} />}
          variant="link"
        >
          新增
        </Button>
      </PermissionGuard>
    </div>
  );
}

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
