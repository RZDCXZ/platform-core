import { MenuSquare } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "rcm-label",
    isTitle: true,
    label: "兑换卡管理",
  },
  {
    key: "rcm-campaign",
    label: "设备礼品卡促销",
    url: routes.apps.rcm.campaign.path,
    permissions: routes.apps.rcm.campaign.permissions,
    icon: <MenuSquare size={16} />,
  },
  {
    key: "rcm-device-gift-card",
    label: "设备礼品卡管理",
    url: routes.apps.rcm.deviceGiftCard.path,
    permissions: routes.apps.rcm.deviceGiftCard.permissions,
    icon: <MenuSquare size={16} />,
  },
  {
    key: "rcm-dgc-gen-record",
    label: "设备礼品卡生成记录",
    url: routes.apps.rcm.dgcGenRecord.path,
    permissions: routes.apps.rcm.dgcGenRecord.permissions,
    icon: <MenuSquare size={16} />,
  },
  {
    key: "rcm-figurine-card",
    label: "F 卡管理",
    url: routes.apps.rcm.figurineCard.path,
    permissions: routes.apps.rcm.figurineCard.permissions,
    icon: <MenuSquare size={16} />,
  },
  {
    key: "rcm-figurine-card-gen-record",
    label: "F 卡生成记录",
    url: routes.apps.rcm.figurineCardGenRecord.path,
    permissions: routes.apps.rcm.figurineCardGenRecord.permissions,
    icon: <MenuSquare size={16} />,
  },
  {
    key: "rcm-general-campaign",
    label: "通用礼品卡促销",
    url: routes.apps.rcm.generalCampaign.path,
    permissions: routes.apps.rcm.generalCampaign.permissions,
    icon: <MenuSquare size={16} />,
  },
  {
    key: "rcm-gift-card",
    label: "通用礼品卡管理",
    url: routes.apps.rcm.giftCard.path,
    permissions: routes.apps.rcm.giftCard.permissions,
    icon: <MenuSquare size={16} />,
  },
  {
    key: "rcm-gic-gen-record",
    label: "通用礼品卡生成记录",
    url: routes.apps.rcm.gicGenRecord.path,
    permissions: routes.apps.rcm.gicGenRecord.permissions,
    icon: <MenuSquare size={16} />,
  },
  {
    key: "rcm-plan",
    label: "套餐管理",
    url: routes.apps.rcm.plan.path,
    permissions: routes.apps.rcm.plan.permissions,
    icon: <MenuSquare size={16} />,
  },
];

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
