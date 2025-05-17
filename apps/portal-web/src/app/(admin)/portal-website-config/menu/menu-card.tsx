import Link from "next/link";
import React from "react";

import { Card, CardContent } from "@/components/ui/card";
import type { PortalMenuItem } from "@/features/portal-website-config";

interface IPortalMenuProps {
  menuItems?: PortalMenuItem[];
}

export function PortalMenuCard({ menuItems = [] }: IPortalMenuProps) {
  return (
    <Card>
      <CardContent>
        <div
          className="grid grid-cols-1 gap-5 gap-y-3"
          data-cy="menu-container"
        >
          {menuItems.map((item, index) => (
            <MenuItem item={item} key={`${index + 1}`} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function MenuItem({ item }: { item: PortalMenuItem }) {
  return (
    <div className="ml-2">
      <div className="flex justify-start gap-2">
        <div className="mb-1 text-base font-medium" data-cy="menu-title">
          {item.title}
        </div>
        <Link
          className="text-primary no-underline"
          data-cy="menu-url"
          href={item.url}
        >
          {item.url}
        </Link>
      </div>
      {item.children && item.children.length > 0 ? (
        <div className="ml-2 pl-3" data-cy="submenu-container">
          {item.children.map((child, index) => (
            <MenuItem item={child} key={`${index + 1}`} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
