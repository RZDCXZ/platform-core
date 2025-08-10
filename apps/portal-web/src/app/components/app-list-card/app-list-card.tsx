"use client";

import Image from "next/image";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import type { PortalApp } from "@/features/portal-website-config";
import { cn } from "@/lib/utils";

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
      className={cn(
        "rounded-lg border-[0.5px] p-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]",
        className,
      )}
      data-cy="app-list-card"
    >
      <CardContent className="p-0! grid grid-cols-3 gap-y-8 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
        {apps.map((app) => (
          <div
            className="flex w-full flex-col items-center justify-start gap-2"
            key={app.appId}
          >
            <Link
              className="bg-primary flex size-[72px] items-center justify-center overflow-hidden rounded-[20px]"
              href={app.runParams}
            >
              <div className="relative size-full">
                <Image alt={app.name} src={app.icon} fill objectFit="cover" />
              </div>
            </Link>
            <p className="w-full max-w-[136px] text-center text-sm leading-5">
              {app.name}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
