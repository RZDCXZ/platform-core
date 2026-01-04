"use client";

import { usePathname } from "next/navigation";
import { useMemo } from "react";

import { SidebarGroup } from "@/components/ui/sidebar";
import { useApplicationContext } from "@/contexts/application";
import { menuHelper } from "@/helpers";
import { checkPermission } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

import { MenuGroup } from "./menu-group";

interface MenuListProps {
  menuItems?: IMenuItem[];
}

export function MenuList({ menuItems = [] }: MenuListProps) {
  const pathname = usePathname();
  const { permissions } = useApplicationContext();

  const filteredMenuItems = useMemo(
    () =>
      menuItems.filter((item) =>
        checkPermission({
          requiredPermissions: item.permissions || [],
          userPermissions: permissions,
        }),
      ),
    [menuItems, permissions],
  );

  const activeKeys = useMemo(
    () =>
      new Set(
        menuHelper.getActivatedItemParentKeys(
          filteredMenuItems,
          pathname || "",
        ),
      ),
    [filteredMenuItems, pathname],
  );

  return (
    <SidebarGroup className="gap-1">
      {filteredMenuItems.map((item) => (
        <MenuGroup key={item.key} menuItem={item} activeKeys={activeKeys} />
      ))}
    </SidebarGroup>
  );
}
