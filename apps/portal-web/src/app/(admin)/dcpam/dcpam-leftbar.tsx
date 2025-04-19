'use client';

import { cn } from '@repo/ui/helpers';
import { Menu, MenuItem, MenuTitle } from '@repo/ui/menu';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/lib/routes';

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
          'w-[160px] px-1 py-0.5 text-sm text-black/35 rounded-lg flex items-center justify-center',
          {
            'text-black w-[160px] px-4 py-2 text-sm rounded-md flex items-center justify-center bg-[#e8e8e9] ':
              isActive,
          },
        )}
      >
        <span className="text-[14px] truncate">{item}</span>
      </div>
    </div>
  );
}

export function DcpamLeftbar() {
  const pathname = usePathname();
  const isMenuActive = (path: string) => {
    const routeLastSegment = path.split('/').filter(Boolean).slice(-1)[0];
    const pathnameLastSegment = pathname
      .split('/')
      .filter(Boolean)
      .slice(-1)[0];

    return routeLastSegment === pathnameLastSegment;
  };

  return (
    <Menu className="mb-6">
      <MenuTitle className="font-semibold">数字内容企业访问权限管理</MenuTitle>

      {/* 企业列表菜单 */}
      <PrimaryMenuItem
        isActive={isMenuActive(routes.apps.dcpam.index.path)}
        item="企业列表"
        path={routes.apps.dcpam.index.path}
      />

      {/* 角色上下架菜单 */}
      <SecondaryMenuItem
        isActive={isMenuActive(
          routes.apps.dcpam.partner.character.view.path(''),
        )}
        item="角色上下架"
        path="#"
      />
    </Menu>
  );
}
