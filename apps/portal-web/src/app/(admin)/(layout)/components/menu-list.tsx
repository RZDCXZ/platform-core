"use client";

import { useMemo } from "react";

import { cn } from "@repo/ui/helpers";
import { Menu, MenuDetails, MenuItem, MenuTitle } from "@repo/ui/menu";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useApplicationContext } from "@/contexts/application";
import { menuHelper } from "@/helpers";
import type { IMenuItem } from "@/types/layout/admin";
import { checkPermission } from "@/lib/route";

function LeftMenuItem({
  menuItem,
  activated,
}: {
  menuItem: IMenuItem;
  activated: Set<string>;
}) {
  const { icon: Icon, isTitle, label, children, url } = menuItem;

  const selected = activated.has(menuItem.key);

  if (isTitle) {
    if (url) {
      return (
        <MenuTitle className="font-semibold">
          <Link href={url}>{label}</Link>
        </MenuTitle>
      );
    }
    return <MenuTitle className="font-semibold">{label}</MenuTitle>;
  }

  if (!children) {
    return (
      <MenuItem className="mb-0.5 pl-4">
        <Link
          className={cn({
            active: selected,
          })}
          href={url ?? ""}
        >
          <div className="flex items-center gap-2">
            {Icon ? <Icon size={18} /> : null}
            {label}
          </div>
        </Link>
      </MenuItem>
    );
  }

  return (
    <MenuItem className="mb-0.5 pl-4">
      <MenuDetails
        label={
          <div className="flex items-center gap-2">
            {Icon ? <Icon size={18} /> : null}
            {label}
          </div>
        }
        open
      >
        {children.map((item, index) => (
          <LeftMenuItem
            activated={activated}
            key={`${index + 1}`}
            menuItem={item}
          />
        ))}
      </MenuDetails>
    </MenuItem>
  );
}

interface MenuListProps {
  menuItems?: IMenuItem[];
}

export function MenuList({ menuItems = [] }: MenuListProps) {
  const pathname = usePathname();
  const { permissions } = useApplicationContext();

  const filteredMenuItems = useMemo(() => {
    const filteredItems = menuItems.filter((item) => {
      const hasPermission = checkPermission({
        requiredPermissions: item.permissions || [],
        userPermissions: permissions,
      });
      return hasPermission;
    });

    return filteredItems;
  }, [menuItems, permissions]);

  const activatedParents = useMemo(
    () =>
      new Set(
        menuHelper.getActivatedItemParentKeys(filteredMenuItems, pathname),
      ),
    [filteredMenuItems, pathname],
  );

  return (
    <Menu className="mb-6">
      {filteredMenuItems.map((item, index) => (
        <LeftMenuItem
          activated={activatedParents}
          key={`${index + 1}`}
          menuItem={item}
        />
      ))}
    </Menu>
  );
}
