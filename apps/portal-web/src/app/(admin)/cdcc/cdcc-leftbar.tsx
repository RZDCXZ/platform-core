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

// 二级菜单项
function SecondaryMenuItem({ item, isActive }: MenuItemProps) {
  return (
    <div className="pl-8">
      <div
        className={cn(
          "flex w-[160px] items-center justify-center rounded-lg px-1 py-0.5 text-sm text-black/35",
          {
            "flex w-[160px] items-center justify-center rounded-md bg-[#e8e8e9] px-4 py-2 text-sm text-black":
              isActive,
          },
        )}
      >
        <span className="truncate text-[14px]">{item}</span>
      </div>
    </div>
  );
}

export function CdccLeftbar() {
  const pathname = usePathname();
  const isMenuActive = (path: string) => {
    const routeLastSegment = path.split("/").filter(Boolean).slice(-1)[0];
    const pathnameLastSegment = pathname
      .split("/")
      .filter(Boolean)
      .slice(-1)[0];

    return routeLastSegment === pathnameLastSegment;
  };

  return (
    <Menu className="mb-6">
      <MenuTitle className="font-semibold">角色数字内容配置</MenuTitle>

      {/* 角色数字内容配置菜单 */}
      <PrimaryMenuItem
        isActive={isMenuActive(routes.apps.cdcc.index.path)}
        item="角色列表"
        path={routes.apps.cdcc.index.path}
      />
      {/* 聊天主题配置菜单 */}
      <SecondaryMenuItem
        isActive={isMenuActive(
          routes.apps.cdcc.chatTopics.character.view.path(""),
        )}
        item="聊天主题配置"
        path="#"
      />
    </Menu>
  );
}
