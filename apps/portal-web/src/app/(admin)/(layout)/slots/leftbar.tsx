"use client";

import { House } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { Logo } from "@/components/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { useApplicationContext } from "@/contexts/application";
import { routes } from "@/lib/route";

import type SimpleBarCore from "simplebar-core";

interface LeftbarProps {
  children: React.ReactNode;
  darkLogo: string;
  lightLogo: string;
}

function Leftbar({ children, darkLogo, lightLogo }: LeftbarProps) {
  const pathname = usePathname();
  const scrollRef = useRef<SimpleBarCore | null>(null);
  const { scope } = useApplicationContext();

  useEffect(() => {
    setTimeout(() => {
      const contentElement = scrollRef.current?.getContentElement();
      const scrollElement = scrollRef.current?.getScrollElement();
      if (contentElement) {
        const activatedItem =
          contentElement.querySelector<HTMLElement>(".active");
        const top = activatedItem?.getBoundingClientRect().top;
        if (activatedItem && scrollElement && top && top !== 0) {
          scrollElement.scrollTo({
            top: scrollElement.scrollTop + top - 300,
            behavior: "smooth",
          });
        }
      }
    }, 100);
  }, [pathname]);

  return (
    <Sidebar className="border-r-[0.5px]! border-[#2222220D]">
      <SidebarHeader className="p-0!">
        <Link
          className="flex h-16 items-center justify-center"
          href={routes.home.index.path}
        >
          <Logo darkLogo={darkLogo} lightLogo={lightLogo} size={30} />
        </Link>
      </SidebarHeader>
      <SidebarHeader className="px-5!">
        <Link
          href={routes.home.index.path}
          className="flex items-center justify-start gap-2"
        >
          <House size={16} />
          <span>返回 {scope}</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>{children}</SidebarContent>
    </Sidebar>
  );
}

export { Leftbar };
