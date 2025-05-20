"use client";

import { Navbar, NavbarCenter, NavbarEnd, NavbarStart } from "@repo/ui/navbar";

import { NotificationButton } from "@/app/(admin)/(layout)/components/notification-button";
// import { SearchButton } from "@/app/(admin)/(layout)/components/search-button";
import { ThemeToggleButton } from "@/components/theme-toggle-button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserMenu } from "@/components/user-menu";
import { cn } from "@/lib/utils";

interface ITopbarProps {
  className?: string;
  avatar: string;
  name: string;
  scope: string;
}

function Topbar({ className, avatar, name, scope }: ITopbarProps) {
  return (
    <Navbar
      className={cn(
        "topbar-wrapper border-border !bg-card z-10 !min-h-[56px] border-b !px-[56px]",
        className,
      )}
    >
      <NavbarStart className="gap-3">
        <SidebarTrigger />
        {/* <SearchButton /> */}
      </NavbarStart>
      <NavbarCenter />
      <NavbarEnd className="gap-1.5">
        <ThemeToggleButton color="ghost" size="sm" />
        <NotificationButton />
        <UserMenu avatar={avatar} className="ml-2" name={name} scope={scope} />
      </NavbarEnd>
    </Navbar>
  );
}

export { Topbar };
