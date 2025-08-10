import { Database, Frame, Tag } from "lucide-react";
import { notFound } from "next/navigation";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { TextTruncate } from "@/components/text-truncate";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

import { listAllResourceLabel } from "./action";

export const dynamic = "force-dynamic";

interface ResourceLayoutProps {
  children: React.ReactNode;
}

export default async function ResourceLayout({
  children,
}: ResourceLayoutProps) {
  const { data: resultData } = await getPartnerByCurrentUser();
  if (!resultData) {
    return notFound();
  }
  const { data: resourceLabels = [] } = await listAllResourceLabel({
    partnerId: resultData.id,
  });

  const menuItems: IMenuItem[] = [
    {
      key: "resource-label",
      isTitle: true,
      label: "资源管理",
    },
    {
      key: "resource-manage",
      label: "所有资源",
      url: routes.apps.resource.index.path,
      permissions: routes.apps.resource.index.permissions,
      icon: <Database size={16} />,
    },
    {
      key: "resource-label-create",
      label: "按标签分类",
      permissions: routes.apps.resource.index.permissions,
      children: resourceLabels.map((label) => ({
        key: `resource-label-${label.id}`,
        label: <TextTruncate maxLength={10} text={label.name} />,
        badge: label.resourceCount ?? 0,
        url: routes.apps.resource.byLabel.path(label.id),
        permissions: routes.apps.resource.byLabel.permissions,
      })),
      icon: <Frame size={16} />,
      scrollable: true,
    },
    {
      key: "resource-label-manage",
      label: "标签管理",
      url: routes.apps.resourceLabels.index.path,
      permissions: routes.apps.resourceLabels.index.permissions,
      icon: <Tag size={16} />,
    },
  ];
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
