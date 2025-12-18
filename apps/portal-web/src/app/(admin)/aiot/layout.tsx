import { BriefcaseBusiness } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "aiot-label",
    isTitle: true,
    label: "AIoT",
  },
  {
    key: "aiot-project",
    label: "项目列表",
    url: routes.apps.aiot.project.index.path,
    permissions: routes.apps.aiot.project.index.permissions,
    icon: <BriefcaseBusiness size={16} />,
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
