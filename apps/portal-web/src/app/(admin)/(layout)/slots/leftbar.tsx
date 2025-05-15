"use client";

import { cn } from "@repo/ui/helpers";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";

import { Logo } from "@/components/logo";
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
    <div className={cn("leftmenu-wrapper !bg-card !border-border")}>
      <Link
        className="flex h-16 items-center justify-center"
        href={routes.home.index.path}
      >
        <Logo darkLogo={darkLogo} lightLogo={lightLogo} size={30} />
      </Link>
      <SimpleBar className="h-[calc(100vh-64px)] lg:h-full" ref={scrollRef}>
        <Link
          className="inline-block px-6 pt-2 text-base font-normal"
          href={routes.home.index.path}
        >
          返回 {scope}
        </Link>
        {children}
      </SimpleBar>
    </div>
  );
}

export { Leftbar };
