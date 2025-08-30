"use client";

import { ArrowLeft, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

import { ThemeToggleButton } from "@/components/theme-toggle-button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { UserMenu } from "@/components/user-menu";
import { useTopbarContext } from "@/contexts/topbar";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface ITopbarProps {
  className?: string;
  avatar: string;
  name: string;
  scope: string;
}

function Topbar({ className, avatar, name, scope }: ITopbarProps) {
  const { toggleSidebar } = useSidebar();
  const { showBack, breadcrumbs } = useTopbarContext();
  const isMobile = useIsMobile();
  const router = useRouter();
  return (
    <div
      className={cn(
        "topbar-wrapper bg-sidebar! min-h-[64px]! px-6! py-2! border-b-[0.5px]! z-10 flex items-center justify-between border-[#2222220D]",
        className,
      )}
    >
      <div className="flex h-9 items-center justify-start gap-2">
        <Button
          data-sidebar="trigger"
          data-slot="sidebar-trigger"
          variant="ghost"
          size="icon"
          className={cn("size-8", className)}
          onClick={toggleSidebar}
        >
          <Menu size={20} />
          <span className="sr-only">Toggle Sidebar</span>
        </Button>
        {/* <SearchButton /> */}
        {breadcrumbs.length > 0 && !isMobile && (
          <div className="flex items-center gap-1">
            {showBack && (
              <Button
                variant="ghost"
                size="icon"
                className={cn("size-8", className)}
                onClick={() => router.back()}
              >
                <ArrowLeft size={20} />
                <span className="sr-only">back</span>
              </Button>
            )}
            <Breadcrumb className="p-0">
              <BreadcrumbList>
                {breadcrumbs.map((breadcrumbItem, index) => (
                  <React.Fragment key={`${index + 1}`}>
                    <BreadcrumbItem>
                      {breadcrumbItem.active ? (
                        <span className="text-foreground text-sm font-normal">
                          {breadcrumbItem.label}
                        </span>
                      ) : (
                        <BreadcrumbLink href={breadcrumbItem.path}>
                          {breadcrumbItem.label}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        )}
      </div>
      <div className="flex items-center justify-end gap-2">
        <ThemeToggleButton color="ghost" size="sm" className="border-none" />
        {/* <NotificationButton /> */}
        <UserMenu avatar={avatar} name={name} scope={scope} />
      </div>
    </div>
  );
}

export { Topbar };
