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
    <div className="relative inline w-[90px]" style={{ height: `${size}px` }}>
      <Image
        alt="logo-dark"
        className="hidden object-contain dark:inline"
        fill
        priority
        src={darkLogo || defaultDarkLogo.src}
      />
      <Image
        alt="logo-light"
        className="inline object-contain dark:hidden"
        fill
        priority
        src={lightLogo || (defaultLightLogo as string)}
      />
    </div>
  );
}

export { Logo };
