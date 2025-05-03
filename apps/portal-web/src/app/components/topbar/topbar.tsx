"use client";

import { useEffect, useState } from "react";

import { Button } from "@repo/ui/button";
import { Drawer } from "@repo/ui/drawer";
import { cn } from "@repo/ui/helpers";
import { Menu as MenuIcon, PhoneCall } from "@repo/ui/icons";
import { MenuItem, MenuDetails, Menu } from "@repo/ui/menu";
import { Navbar, NavbarStart, NavbarEnd } from "@repo/ui/navbar";
import Link from "next/link";

import { NotificationButton } from "@/app/(admin)/(layout)/components/notification-button";
import { Logo } from "@/components/logo";
import { ThemeToggleButton } from "@/components/theme-toggle-button";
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
        "fixed inset-x-0 top-0 z-[60] backdrop-blur-sm transition-all duration-500 dark:bg-base-100",
        {
          "z-20 border-b border-base-content/10 bg-base-100 lg:bg-opacity-90 dark:lg:bg-opacity-95":
            !atTop,
          "bg-white": atTop,
        },
        className,
      )}
      data-cy="landing-page-topbar"
    >
      <div className="lg:px-[56px] md:px-[32px] sm:px-[24px] px-[16px] max-w-[1920px] mx-auto">
        <Navbar className="!p-0 !min-h-[56px]">
          <NavbarStart className="gap-2">
            <div className="flex-none lg:hidden">
              <Drawer
                className="z-10"
                onClickOverlay={() => {
                  setDrawerOpened(!drawerOpened);
                }}
                open={drawerOpened}
                side={
                  <Menu className="min-h-full w-80 gap-2 bg-base-100 p-4 text-base-content">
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
                }
              >
                <Button
                  color="ghost"
                  onClick={() => {
                    setDrawerOpened(true);
                  }}
                  shape="square"
                >
                  <MenuIcon className="inline-block text-xl" />
                </Button>
              </Drawer>
            </div>

            <Logo darkLogo={darkLogo} lightLogo={lightLogo} size={30} />
            <div className="flex-none hidden lg:inline-flex">
              <Menu className="gap-2 px-1 ml-[36px]" horizontal size="sm">
                {menuItems.map((item, index) => (
                  <NestedMenuItem item={item} key={`${index + 1}`} />
                ))}
              </Menu>
            </div>
          </NavbarStart>

          <NavbarEnd className="gap-1.5">
            {contactNum ? (
              <div className="hidden sm:block">
                <div className="flex items-center gap-2 text-[rgba(0,0,0,0.35)] dark:text-base-content/35">
                  <PhoneCall className="inline-block" width={24} />
                  <span className="text-[14px]  leading-none inline-flex items-center ">
                    {contactNum}
                  </span>
                </div>
              </div>
            ) : null}
            <ThemeToggleButton color="ghost" shape="circle" size="sm" />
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
      <MenuItem >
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
