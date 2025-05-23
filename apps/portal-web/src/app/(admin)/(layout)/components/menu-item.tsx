"use client";

import Link from "next/link";

import {
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { useApplicationContext } from "@/contexts/application";
import { checkPermission } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

interface MenuItemProps {
  item: IMenuItem;
  activeKeys: Set<string>;
}

export function MenuItem({ item, activeKeys }: MenuItemProps) {
  const { permissions } = useApplicationContext();
  const Icon = item.icon;
  const { action } = item;
  let showAction = false;
  const ActionIcon = action?.icon;
  if (action) {
    showAction = action.permissions
      ? checkPermission({
          requiredPermissions: action.permissions,
          userPermissions: permissions,
        })
      : true;
  }

  return (
    <SidebarMenuItem key={item.key}>
      <SidebarMenuButton
        asChild
        isActive={activeKeys.has(item.key)}
        disabled={item.disabled}
        className="data-[active=true]:bg-sidebar-primary data-[active=true]:rounded-lg data-[active=true]:font-normal"
      >
        <Link href={item.url || ""} className="px-3">
          {Icon ? Icon : null}
          <span>{item.label}</span>
        </Link>
      </SidebarMenuButton>
      {showAction && (
        <SidebarMenuAction>
          <Link href={action?.url || ""}>{ActionIcon ? ActionIcon : null}</Link>
        </SidebarMenuAction>
      )}
      {item.badge !== undefined ? (
        <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
      ) : null}
      {item.children?.length ? (
        <SidebarMenuSub>
          {item.children.map((child) => (
            <SidebarMenuSubItem
              key={child.key}
              className="flex items-center justify-between"
            >
              <SidebarMenuSubButton
                asChild
                isActive={activeKeys.has(child.key)}
                className="grow"
              >
                {child.disabled ? (
                  <div>
                    {child.icon ? child.icon : null}
                    <span>{child.label}</span>
                  </div>
                ) : (
                  <Link href={child.url || ""}>
                    {child.icon ? child.icon : null}
                    <span>{child.label}</span>
                  </Link>
                )}
              </SidebarMenuSubButton>
              {child.badge !== undefined ? (
                <span className="grow-0">{child.badge}</span>
              ) : null}
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      ) : null}
    </SidebarMenuItem>
  );
}
