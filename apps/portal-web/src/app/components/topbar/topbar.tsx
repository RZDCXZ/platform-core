"use client";

import { ChevronDown, Menu as MenuIcon, Phone } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { NotificationButton } from "@/app/(admin)/(layout)/components/notification-button";
import { Logo } from "@/components/logo";
import { ThemeToggleButton } from "@/components/theme-toggle-button";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  const [atTop, setAtTop] = useState(true);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    const onWindowScroll = () => {
      setAtTop(window.scrollY < 30);
    };
    window.addEventListener("scroll", onWindowScroll);
    onWindowScroll();
  }, []);

  // 递归渲染多级菜单
  function renderMenuItem(item: PortalMenuItem) {
    const hasChildren = item.children && item.children.length > 0;
    const hasUrl = !!item.url;
    if (hasChildren) {
      return (
        <DropdownMenuSub key={item.title}>
          <DropdownMenuSubTrigger className="flex cursor-pointer items-center">
            {hasUrl ? (
              <Link
                href={item.url}
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="flex-1"
              >
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {item.children?.map((child) => renderMenuItem(child))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      );
    }
    if (hasUrl) {
      return (
        <DropdownMenuItem key={item.title} asChild>
          <Link className="cursor-pointer" href={item.url}>
            {item.title}
          </Link>
        </DropdownMenuItem>
      );
    }
    return (
      <DropdownMenuItem className="cursor-pointer" key={item.title}>
        {item.title}
      </DropdownMenuItem>
    );
  }

  return (
    <div
      className={cn(
        "bg-card z-60 backdrop-blur-xs fixed inset-x-0 top-0 transition-all duration-500",
        {
          "border-base-content/10 bg-card z-20 border-b lg:bg-opacity-90 dark:lg:bg-opacity-95":
            !atTop,
        },
        className,
      )}
      data-cy="landing-page-topbar"
    >
      <div className="mx-auto max-w-[1920px] px-[16px] sm:px-[24px] md:px-[32px] lg:px-[56px]">
        <div className="min-h-16! p-0! flex justify-between">
          <div className="flex items-center justify-start gap-2">
            <div className="flex-none lg:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-12 w-12 cursor-pointer !ring-0"
                  >
                    <MenuIcon className="inline-block !h-6 !w-6" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="mt-2 w-48">
                  {menuItems.map((item) => renderMenuItem(item))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="inline-flex items-center justify-start gap-8">
              <Logo darkLogo={darkLogo} lightLogo={lightLogo} size={30} />
              <div className="flex hidden items-center justify-start gap-2.5 px-2 lg:block">
                <div className="h-5 w-[0.50px] bg-neutral-800/20" />
              </div>
              <div className="-ml-4 hidden flex-none lg:inline-flex">
                {menuItems.map((item, idx) => {
                  const hasChildren = item.children && item.children.length > 0;
                  const hasUrl = !!item.url;
                  if (hasChildren) {
                    return (
                      <DropdownMenu
                        key={item.title}
                        open={openIndex === idx}
                        onOpenChange={(open) => {
                          setOpenIndex(open ? idx : null);
                        }}
                        modal={false}
                      >
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className="flex cursor-pointer items-center gap-1 text-sm font-medium focus:!ring-0"
                            onMouseEnter={() => {
                              setOpenIndex(idx);
                            }}
                          >
                            {hasUrl ? (
                              <Link
                                href={item.url}
                                className="flex h-full flex-1 items-center"
                                style={{ minWidth: 0 }}
                                onClick={(e) => {
                                  if (
                                    (e.target as HTMLElement).closest(
                                      ".dropdown-arrow",
                                    )
                                  ) {
                                    e.preventDefault();
                                  }
                                }}
                              >
                                {item.title}
                              </Link>
                            ) : (
                              <span className="flex h-full flex-1 items-center">
                                {item.title}
                              </span>
                            )}
                            <span
                              className="dropdown-arrow ml-1 flex items-center"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                              onMouseDown={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <ChevronDown
                                className={`inline-block transition-transform duration-200 ${openIndex === idx ? "rotate-180" : ""}`}
                                size={16}
                              />
                            </span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="start"
                          className="mt-2"
                          onMouseLeave={() => {
                            setOpenIndex(null);
                          }}
                          onCloseAutoFocus={(e) => {
                            e.preventDefault();
                          }}
                        >
                          {Array.isArray(item.children) &&
                            item.children.map((child) => renderMenuItem(child))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    );
                  }
                  return (
                    <Button
                      key={item.title}
                      asChild
                      variant="ghost"
                      className="text-sm font-medium !ring-0"
                    >
                      <Link href={item.url}>{item.title}</Link>
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="inline-flex items-center justify-start gap-1.5">
            {contactNum ? (
              <div className="hidden sm:block">
                <div className="dark:text-base-content/35 flex items-center gap-2.5 px-1.5 text-neutral-800">
                  <Phone className="h-4 w-4" />
                  <span className="inline-flex items-center text-sm leading-none">
                    {contactNum}
                  </span>
                </div>
              </div>
            ) : null}
            <div className="flex hidden items-center justify-start gap-2.5 px-2 sm:block">
              <div className="h-5 w-[0.50px] bg-neutral-800/20" />
            </div>
            <div className="flex h-8 w-8 items-center justify-center gap-2.5">
              <ThemeToggleButton
                color="ghost"
                size="sm"
                className="border-none"
              />
            </div>
            <div className="flex h-8 w-8 items-center justify-center gap-2.5">
              <NotificationButton />
            </div>
            <UserMenu avatar={avatar} name={name} scope={scope} />
          </div>
        </div>
      </div>
    </div>
  );
}
