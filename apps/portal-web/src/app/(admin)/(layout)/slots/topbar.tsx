"use client";

// import { SearchButton } from "@/app/(admin)/(layout)/components/search-button";
import { Menu } from "lucide-react";

import { ThemeToggleButton } from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { UserMenu } from "@/components/user-menu";
import { cn } from "@/lib/utils";

interface ITopbarProps {
  className?: string;
  avatar: string;
  name: string;
  scope: string;
}

function Topbar({ className, avatar, name, scope }: ITopbarProps) {
  const { toggleSidebar } = useSidebar();
  return (
    <div
      className={cn(
        "topbar-wrapper bg-sidebar! min-h-[64px]! px-4! py-2! border-b-[0.5px]! z-10 flex items-center justify-between border-[#2222220D]",
        className,
      )}
    >
      <div className="flex h-9 items-center justify-start gap-1.5">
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
      </div>
      <div className="flex items-center justify-end gap-1.5">
        <ThemeToggleButton color="ghost" size="sm" className="border-none" />
        {/* <NotificationButton /> */}
        <UserMenu avatar={avatar} name={name} scope={scope} />
      </div>
    </div>
  );
}

export { Topbar };
