"use client";

import Image from "next/image";

import defaultDarkLogo from "@/assets/images/logo/logo-blue.png";
import defaultLightLogo from "@/assets/images/logo/logo.svg";

interface ILogoProp {
  size?: number;
  darkLogo?: string;
  lightLogo?: string;
}

function Logo({ size = 24, darkLogo, lightLogo }: ILogoProp) {
  return (
    <div className="inline relative w-[90px]" style={{ height: `${size}px` }}>
      <Image
        alt="logo-dark"
        className="hidden dark:inline object-contain"
        fill
        priority
        src={darkLogo || defaultDarkLogo.src}
      />
      <Image
        alt="logo-light"
        className="inline dark:hidden object-contain"
        fill
        priority
        src={lightLogo || (defaultLightLogo as string)}
      />
    </div>
  );
}

export { Logo };
