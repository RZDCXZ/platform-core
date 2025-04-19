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
      <CardBody className="flex !flex-row flex-wrap !gap-8 !py-[24px] !px-[32px]">
        {apps.map((app) => (
          <Link
            className="flex flex-col gap-2 justify-center items-center"
            href={app.runParams}
            key={app.appId}
          >
            <div className="w-16 h-16 rounded-[8px] overflow-hidden flex items-center justify-center transition-colors">
              {app.icon ? (
                <Image
                  alt={app.name}
                  className="w-full h-full flex items-center justify-center object-cover"
                  height={56}
                  src={app.icon}
                  width={56}
                />
              ) : (
                <Settings />
              )}
            </div>
            <p className="text-[14px] text-black/85 truncate w-full text-center dark:text-base-content/85">
              {app.name}
            </p>
          </Link>
        ))}
      </CardBody>
    </Card>
  );
}
