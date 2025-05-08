import Image from "next/image";
import { cn } from "src/lib/utils";

import type { ReactNode } from "react";

interface GiztoyApplicationTitleProps {
  containerClassName?: string;
  logoWidth: number;
  logoHeight: number;
  logoClassName?: string;
  slogan: string | ReactNode;
  sloganClassName?: string;
}

export function GiztoyApplicationTitle({
  containerClassName = "",
  logoWidth,
  logoHeight,
  logoClassName = "",
  slogan,
  sloganClassName = "",
}: GiztoyApplicationTitleProps) {
  return (
    <div className={cn("flex items-center justify-center", containerClassName)}>
      <Image
        alt="giztoy-logo"
        height={logoHeight}
        src="/assets/giztoy-application/giztoy-logo.svg"
        width={logoWidth}
      />
      <Image
        alt="giztoy-vector"
        className={cn("", logoClassName)}
        height={24}
        src="/assets/giztoy-application/giztoy-vector.svg"
        width={24}
      />
      <span
        className={cn(
          "text-[40px] font-bold leading-[60px] text-black",
          sloganClassName,
        )}
      >
        {slogan}
      </span>
    </div>
  );
}
