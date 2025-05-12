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

export function DsppmLeftbar() {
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
      <MenuTitle className="font-semibold">产品参数管理</MenuTitle>

      {/* 产品信息 */}
      <PrimaryMenuItem
        isActive={isMenuActive(routes.apps.dsppm.index.path)}
        item="产品信息"
        path={routes.apps.dsppm.index.path}
      />
    </Menu>
  );
}
