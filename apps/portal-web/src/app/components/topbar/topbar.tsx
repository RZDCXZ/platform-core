"use client";

import { cn } from "@repo/ui/helpers";
import { Menu as MenuIcon, PhoneCall } from "@repo/ui/icons";
import { Menu, MenuDetails, MenuItem } from "@repo/ui/menu";
import { Navbar, NavbarEnd, NavbarStart } from "@repo/ui/navbar";
import Link from "next/link";
import { useEffect, useState } from "react";

import { NotificationButton } from "@/app/(admin)/(layout)/components/notification-button";
import { Logo } from "@/components/logo";
import { ThemeToggleButton } from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { UserMenu } from "@/components/user-menu/user-menu";
import type { PortalMenuItem } from "@/features/portal-website-config";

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
        <Navbar className="!min-h-[56px] !p-0">
          <NavbarStart className="gap-2">
            <div className="flex-none lg:hidden">
              <Drawer
                open={drawerOpened}
                direction="right"
                shouldScaleBackground
                onClose={() => {
                  setDrawerOpened(!drawerOpened);
                }}
              >
                <DrawerTrigger asChild>
                  <Button
                    color="ghost"
                    onClick={() => {
                      setDrawerOpened(true);
                    }}
                  >
                    <MenuIcon className="inline-block text-xl" />
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="left-auto right-0 top-0 mt-0 rounded-none">
                  <Menu className="bg-base-100 text-base-content min-h-full w-80 gap-2 p-4">
                    <MenuItem className="font-medium">
                      <Logo
                        darkLogo={darkLogo}
                        lightLogo={lightLogo}
                        size={30}
                      />
                    </MenuItem>
                    {menuItems.map((item, index) => (
                      <NestedMenuItem item={item} key={`${index + 1}`} />
                    ))}
                  </Menu>
                </DrawerContent>
              </Drawer>
            </div>

            <Logo darkLogo={darkLogo} lightLogo={lightLogo} size={30} />
            <div className="hidden flex-none lg:inline-flex">
              <Menu className="ml-[36px] gap-2 px-1" horizontal size="sm">
                {menuItems.map((item, index) => (
                  <NestedMenuItem item={item} key={`${index + 1}`} />
                ))}
              </Menu>
            </div>
          </NavbarStart>

          <NavbarEnd className="gap-1.5">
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
          </NavbarEnd>
        </Navbar>
      </div>
    </div>
  );
}

function NestedMenuItem({ item }: { item: PortalMenuItem }) {
  if (item.children && item.children.length > 0) {
    return (
      <MenuItem>
        <MenuDetails
          className="font-medium"
          triggerSubMenuAction="hover"
          label={
            <Link href={item.url} className="ui-whitespace-nowrap">
              {item.title}
            </Link>
          }
        >
          {item.children.map((child, index) => (
            <NestedMenuItem item={child} key={`${index + 1}`} />
          ))}
        </MenuDetails>
      </MenuItem>
    );
  }

  return (
    <MenuItem className="font-large">
      <Link href={item.url}>
        <span className="whitespace-nowrap">{item.title}</span>
      </Link>
    </MenuItem>
  );
}
