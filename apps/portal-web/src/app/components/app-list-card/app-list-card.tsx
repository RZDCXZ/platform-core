"use client";

import { Card, CardBody } from "@repo/ui/cards";
import { cn } from "@repo/ui/helpers";
import { Settings } from "@repo/ui/icons";
import Image from "next/image";
import Link from "next/link";

import type { PortalApp } from "@/features/portal-website-config";

interface AppListCardProps {
  className?: string;
  apps: PortalApp[];
}
export function AppListCard({ className, apps }: AppListCardProps) {
  if (!apps.length) {
    return null;
  }
  return (
    <Card
      bordered={false}
      className={cn("bg-base-100 border-none py-[4px]", className)}
      data-cy="app-list-card"
    >
      <CardBody className="flex !flex-row flex-wrap !gap-8 !px-[32px] !py-[24px]">
        {apps.map((app) => (
          <Link
            className="flex flex-col items-center justify-center gap-2"
            href={app.runParams}
            key={app.appId}
          >
            <div className="flex size-16 items-center justify-center overflow-hidden rounded-[8px] transition-colors">
              {app.icon ? (
                <Image
                  alt={app.name}
                  className="flex size-full items-center justify-center object-cover"
                  height={56}
                  src={app.icon}
                  width={56}
                />
              ) : (
                <Settings />
              )}
            </div>
            <p className="dark:text-base-content/85 w-full truncate text-center text-[14px] text-black/85">
              {app.name}
            </p>
          </Link>
        ))}
      </CardBody>
    </Card>
  );
}
