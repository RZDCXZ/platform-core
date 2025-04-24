"use client";

import { cn } from "@repo/ui/helpers";
import { Menu, MenuItem, MenuTitle } from "@repo/ui/menu";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { routes } from "@/lib/route";

interface MenuItemProps {
  item: string;
  path: string;
  isActive: boolean;
}

// 一级菜单项
function PrimaryMenuItem({ item, path, isActive }: MenuItemProps) {
  return (
    <MenuItem className="mb-0.5 pl-4">
      <Link
        className={cn({
          active: isActive,
        })}
        href={path}
      >
        <div className="flex items-center gap-2">{item}</div>
      </Link>
    </MenuItem>
  );
}

export function DceLeftbar() {
  const pathname = usePathname();
  const isMenuActive = (path: string) => {
    return pathname.startsWith(path);
  };

  return (
    <Menu className="mb-6">
      <MenuTitle className="font-semibold">数字内容编辑</MenuTitle>
      {/* 数字内容编辑菜单 */}
      <PrimaryMenuItem
        isActive={isMenuActive(routes.apps.dce.character.index.path)}
        item="角色编辑"
        path={routes.apps.dce.index.path}
      />
      <PrimaryMenuItem
        isActive={isMenuActive(routes.apps.dce.voice.index.path)}
        item="声音编辑"
        path={routes.apps.dce.voice.baseInfo.path}
      />
      <PrimaryMenuItem
        isActive={isMenuActive(routes.apps.dce.chatTopic.index.path)}
        item="聊天主题编辑"
        path={routes.apps.dce.chatTopic.baseInfo.path}
      />
    </Menu>
  );
}
