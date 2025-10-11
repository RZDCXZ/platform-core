import { Wifi } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "mm-label",
    isTitle: true,
    label: "曲库",
  },
  {
    key: "mm-audio-track",
    label: "曲库",
    url: routes.apps.mm.audioTrack.index.path,
    permissions: routes.apps.mm.audioTrack.index.permissions,
    icon: <Wifi size={16} />,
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
