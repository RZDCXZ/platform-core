"use client";

import Link from "next/link";

import {
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
} from "@/components/ui/sidebar";
import type { IMenuItem } from "@/types/layout/admin";

import { MenuItem } from "./menu-item";

interface MenuGroupProps {
  menuItem: IMenuItem;
  activeKeys: Set<string>;
}

export function MenuGroup({ menuItem, activeKeys }: MenuGroupProps) {
  const { isTitle, label, url } = menuItem;

  if (isTitle) {
    return (
      <SidebarGroupLabel className="px-3 text-sm font-medium leading-5">
        {url ? <Link href={url}>{label}</Link> : label}
      </SidebarGroupLabel>
    );
  }

  return (
    <SidebarGroupContent>
      <SidebarMenu>
        <MenuItem item={menuItem} activeKeys={activeKeys} />
      </SidebarMenu>
    </SidebarGroupContent>
  );
}
