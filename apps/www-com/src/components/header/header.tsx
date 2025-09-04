"use client";

import { useScroll } from "ahooks";

import { DesktopHeader } from "./desktop-header";
import { MobileHeader } from "./mobile-header";

interface HeaderProps {
  lang: string;
  initTextWhite?: boolean;
}

export function Header({ lang, initTextWhite = true }: HeaderProps) {
  const scroll = useScroll(
    typeof window !== "undefined" ? window.document : null,
  );

  const scrollTop = scroll?.top || 0;

  const opacity = Math.min(scrollTop / 100, 1);

  return (
    <header
      className={`fixed left-0 top-0 z-50 w-full transition-all duration-200 ${initTextWhite ? "text-white" : "text-black"} `}
    >
      <DesktopHeader
        lang={lang}
        initTextWhite={initTextWhite}
        opacity={opacity}
      />
      <MobileHeader
        lang={lang}
        initTextWhite={initTextWhite}
        opacity={opacity}
      />
    </header>
  );
}
