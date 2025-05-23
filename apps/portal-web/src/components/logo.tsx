"use client";

import Image from "next/image";

import defaultDarkLogo from "@/assets/images/logo/logo-blue.png";
import defaultLightLogo from "@/assets/images/logo/logo.svg";
import { cn } from "@/lib/utils";

// eslint-disable-next-line import/order -- disable import/order rule for this file
import { useTheme } from "next-themes";

interface ILogoProp {
  size?: number;
  darkLogo?: string;
  lightLogo?: string;
}

function Logo({ size = 24, darkLogo, lightLogo }: ILogoProp) {
  const { resolvedTheme } = useTheme();
  return (
    <div className="relative inline w-[90px]" style={{ height: `${size}px` }}>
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
