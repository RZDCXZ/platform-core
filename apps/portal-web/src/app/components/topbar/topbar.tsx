"use client";

import { Menu as MenuIcon, PhoneCall } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { NotificationButton } from "@/app/(admin)/(layout)/components/notification-button";
import { Logo } from "@/components/logo";
import { ThemeToggleButton } from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { UserMenu } from "@/components/user-menu/user-menu";
import type { PortalMenuItem } from "@/features/portal-website-config";
import { cn } from "@/lib/utils";

interface ITopbarProps {
  className?: string;
  contactNum?: string;
  darkLogo: string;
  lightLogo: string;
  avatar: string;
  name: string;
  scope: string;
  menuItems: PortalMenuItem[];
}

export function Topbar({
  className,
  contactNum,
  darkLogo,
  lightLogo,
  avatar,
  name,
  scope,
  menuItems = [],
}: ITopbarProps) {
  const [drawerOpened, setDrawerOpened] = useState(false);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onWindowScroll = () => {
      setAtTop(window.scrollY < 30);
    };
    window.addEventListener("scroll", onWindowScroll);
    onWindowScroll();
  }, []);

  return (
    <div
      className={cn(
        "bg-card fixed inset-x-0 top-0 z-[60] backdrop-blur-sm transition-all duration-500",
        {
          "border-base-content/10 bg-card z-20 border-b lg:bg-opacity-90 dark:lg:bg-opacity-95":
            !atTop,
        },
        className,
      )}
      data-cy="landing-page-topbar"
    >
      <div className="mx-auto max-w-[1920px] px-[16px] sm:px-[24px] md:px-[32px] lg:px-[56px]">
        <div className="flex !min-h-[56px] justify-between !p-0">
          <div className="flex items-center justify-start gap-2">
            <div className="flex-none lg:hidden">
              <Sheet
                open={drawerOpened}
                onOpenChange={() => {
                  setDrawerOpened(!drawerOpened);
                }}
              >
                <SheetTrigger asChild>
                  <Button
                    color="ghost"
                    onClick={() => {
                      setDrawerOpened(true);
                    }}
                  >
                    <MenuIcon className="inline-block text-xl" />
                  </Button>
                </SheetTrigger>
                <SheetContent className="left-auto right-0 top-0 mt-0 rounded-none">
                  {/* 移动端的菜单 */}
                </SheetContent>
              </Sheet>
            </div>

            <Logo darkLogo={darkLogo} lightLogo={lightLogo} size={30} />
            <div className="hidden flex-none lg:inline-flex">
              <NavigationMenu>
                <NavigationMenuList>
                  {menuItems.map((item, index) => (
                    <NavigationMenuItem key={`${index + 1}`}>
                      <NavigationMenuTrigger>
                        <Link href={item.url}> {item.title}</Link>
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <NavigationMenuLink>Link</NavigationMenuLink>
                      </NavigationMenuContent>
                    </NavigationMenuItem>
                  ))}
                </NavigationMenuList>
              </NavigationMenu>
            </div>
          </div>

          <div className="flex items-center justify-end gap-1.5">
            {contactNum ? (
              <div className="hidden sm:block">
                <div className="dark:text-base-content/35 flex items-center gap-2 text-[rgba(0,0,0,0.35)]">
                  <PhoneCall className="inline-block" width={24} />
                  <span className="inline-flex items-center text-[14px] leading-none">
                    {contactNum}
                  </span>
                </div>
              </div>
            ) : null}
            <ThemeToggleButton color="ghost" size="sm" />
            <NotificationButton />
            <UserMenu avatar={avatar} name={name} scope={scope} />
          </div>
        </div>
      </div>
    </div>
  );
}
