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
      <SidebarGroupLabel className="-mb-1 px-2 text-sm font-normal">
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
