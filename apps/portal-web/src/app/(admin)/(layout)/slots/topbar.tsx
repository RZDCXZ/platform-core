"use client";

import { Button } from "@repo/ui/button";
import { cn } from "@repo/ui/helpers";
import { Menu } from "@repo/ui/icons";
import { Navbar, NavbarCenter, NavbarEnd, NavbarStart } from "@repo/ui/navbar";

import { NotificationButton } from "@/app/(admin)/(layout)/components/notification-button";
import { SearchButton } from "@/app/(admin)/(layout)/components/search-button";
import { ThemeToggleButton } from "@/components/theme-toggle-button";
import { UserMenu } from "@/components/user-menu";
import { useLayoutContext } from "@/contexts/layout";

interface ITopbarProps {
  className?: string;
  avatar: string;
  name: string;
  scope: string;
}

function Topbar({ className, avatar, name, scope }: ITopbarProps) {
  const { hideLeftbar, state } = useLayoutContext();

  return (
    <Navbar
      className={cn(
        "topbar-wrapper border-border !bg-card z-10 !min-h-[56px] border-b !px-[56px]",
        className,
      )}
    >
      <NavbarStart className="gap-3">
        <Button
          aria-label="Leftmenu toggle"
          color="ghost"
          onClick={() => {
            hideLeftbar(!state.leftbar.hide);
          }}
          shape="square"
          size="sm"
        >
          <Menu className="inline-block" size={20} />
        </Button>
        <SearchButton />
      </NavbarStart>
      <NavbarCenter />
      <NavbarEnd className="gap-1.5">
        <ThemeToggleButton color="ghost" shape="circle" size="sm" />
        <NotificationButton />
        <UserMenu avatar={avatar} className="ml-2" name={name} scope={scope} />
      </NavbarEnd>
    </Navbar>
  );
}

export { Topbar };
