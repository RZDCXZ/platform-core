"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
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

function SubMenuItems({
  items,
  activeKeys,
}: {
  items: IMenuItem[];
  activeKeys: Set<string>;
}) {
  const activeItemRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeKeys]);

  return (
    <div className="flex flex-col gap-1">
      {items.map((child) => (
        <SidebarMenuSubItem
          key={child.key}
          className="flex items-center"
          ref={activeKeys.has(child.key) ? activeItemRef : undefined}
        >
          <SidebarMenuSubButton
            asChild
            className="grow gap-0"
            isActive={activeKeys.has(child.key)}
          >
            {child.disabled ? (
              <div>
                {child.icon ? child.icon : null}
                <span className="grow">{child.label}</span>
                {child.badge !== undefined ? (
                  <span>({child.badge})</span>
                ) : null}
              </div>
            ) : (
              <Link href={child.url || ""}>
                {child.icon ? child.icon : null}
                <span className="grow">{child.label}</span>
                {child.badge !== undefined ? (
                  <span>({child.badge})</span>
                ) : null}
              </Link>
            )}
          </SidebarMenuSubButton>
        </SidebarMenuSubItem>
      ))}
    </div>
  );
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
        className={`data-[active=true]:bg-sidebar-primary data-[active=true]:rounded-lg data-[active=true]:font-normal ${item.disabled ? "hover:bg-transparent focus:bg-transparent" : ""}`}
      >
        <Link
          href={item.url || ""}
          className={`px-3 ${item.disabled ? "pointer-events-none" : ""}`}
        >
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
          {item.scrollable ? (
            <ScrollArea className="max-h-72 overflow-y-auto">
              <SubMenuItems items={item.children} activeKeys={activeKeys} />
            </ScrollArea>
          ) : (
            <SubMenuItems items={item.children} activeKeys={activeKeys} />
          )}
        </SidebarMenuSub>
      ) : null}
    </SidebarMenuItem>
  );
}
