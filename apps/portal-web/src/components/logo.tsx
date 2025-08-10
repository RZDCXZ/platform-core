"use client";

import Image from "next/image";
import { useTheme } from "next-themes";

import defaultDarkLogo from "@/assets/images/logo/logo-blue.png";
import defaultLightLogo from "@/assets/images/logo/logo.svg";
import { cn } from "@/lib/utils";

interface ILogoProp {
  size?: number;
  darkLogo?: string;
  lightLogo?: string;
  className?: string;
}

function Logo({ size = 24, darkLogo, lightLogo, className }: ILogoProp) {
  const { resolvedTheme } = useTheme();
  return (
    <div
      className={cn("relative inline w-[90px]", className)}
      style={{ height: `${size}px` }}
    >
      <Image
        alt="logo-dark"
        className={cn("object-contain", {
          hidden: resolvedTheme === "light",
          inline: resolvedTheme === "dark",
        })}
        fill
        priority
        src={darkLogo || defaultDarkLogo.src}
      />
      <Image
        alt="logo-light"
        className={cn("object-contain", {
          hidden: resolvedTheme === "dark",
          inline: resolvedTheme === "light",
        })}
        fill
        priority
        src={lightLogo || (defaultLightLogo as string)}
      />
    </div>
  );
}

export { Logo };
