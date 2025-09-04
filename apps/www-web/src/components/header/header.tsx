"use client";

import { useScroll } from "ahooks";
import { useSearchParams } from "next/navigation";
import { DesktopHeader } from "./desktop-header";
import { MobileHeader } from "./mobile-header";

interface HeaderProps {
  lang: string;
  initTextWhite?: boolean;
}

export function Header({ lang, initTextWhite = true }: HeaderProps) {
  const searchParams = useSearchParams();
  const hideLayout = searchParams.get("hideLayout") === "true";

  const scroll = useScroll(
    typeof window !== "undefined" ? window.document : null,
  );

  if (hideLayout) {
    return null;
  }

  const scrollTop = scroll?.top || 0;

  const opacity = Math.min(scrollTop / 100, 1);

  return (
    <header
      className={`pointer-events-none fixed left-0 top-0 z-50 w-full transition-all duration-200 ${initTextWhite ? "text-white" : "text-black"} `}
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
