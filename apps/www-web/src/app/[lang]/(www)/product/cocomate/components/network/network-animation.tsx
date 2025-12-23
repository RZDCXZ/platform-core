"use client";

import { Alignment, Fit, Layout, useRive } from "@rive-app/react-canvas";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import useOnScreen from "src/hooks/use-on-screen";
import { cn } from "src/lib/utils";
import styles from "./network-animation.module.css";

type Props = {
  className?: string;
  showOnce?: boolean;
};

export function NetworkAnimation({ className, showOnce = false }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible] = useOnScreen(ref);
  const [hasPlayed, setHasPlayed] = useState(false);
  const riveRef = useRef<{ play: () => void } | null>(null);

  useEffect(() => {
    if (!showOnce && !isVisible && hasPlayed) {
      setHasPlayed(false);
    }
  }, [isVisible, hasPlayed, showOnce]);

  const stateClass = useMemo(() => {
    if ((showOnce && hasPlayed) || (!showOnce && hasPlayed && isVisible))
      return "final";
    return isVisible ? "play" : "";
  }, [isVisible, hasPlayed, showOnce]);
  const gradientId = useId();

  const { rive, RiveComponent } = useRive({
    src: "/assets/cocomate/network-animation.riv",
    autoplay: false,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  useEffect(() => {
    if (rive) {
      riveRef.current = {
        play: () => {
          rive.reset();
          rive.play();
        },
      };
    }
  }, [rive]);

  return (
    <div
      className={cn(
        "relative h-[172px] w-[1002px]",
        styles[stateClass as keyof typeof styles],
        className,
      )}
      ref={ref}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1002 172"
        className={cn("h-full w-full", styles.svg)}
        fill="none"
        onAnimationStart={() => riveRef.current?.play()}
        onAnimationEnd={() => setHasPlayed(true)}
      >
        <path
          d="M810.906 12.6318C820.314 12.6319 830.45 14.2574 841.504 17.5068C852.78 20.8558 864.721 25.763 877.518 32.4277L879.767 52.2891C862.187 42.9386 848.631 38.463 838.368 38.4629C829.056 38.4629 824.526 41.5793 824.811 48.0117C825.096 54.6765 830.639 63.9611 841.915 76.2627C849.517 84.5523 858.07 92.2449 867.572 99.2744C877.423 106.569 887.306 112.405 897.125 116.716C907.134 121.126 915.971 123.348 923.446 123.348C930.922 123.348 935.609 121.325 937.858 117.346L891.335 73.1797H921.166L1001.62 144.237C1002.95 152.726 1000.8 159.457 995.031 164.298C989.14 169.205 980.556 171.692 969.343 171.692C953.537 171.692 934.596 166.686 913.247 156.938C892.722 147.587 872.608 135.218 853.318 120.264C835.264 106.304 819.996 91.5818 807.39 76.2959C795.702 62.1707 788.638 50.3665 785.692 40.5518C782.873 31.2676 783.824 24.3704 788.321 19.5625C792.661 14.9203 800.169 12.6318 810.906 12.6318ZM93.4404 97.7871L196.637 14.6924H222.99L178.551 98.7158L264.675 14.6924H292.041L148.998 167.154H103.735L168.415 61.0146L45.2637 167.154H0L125.273 14.6924H154.795L93.4404 97.7871ZM731.813 89.0996H757.121L740.334 64.1318H771.565L790.443 89.0996H808.973L839.982 127.696H819.711L849.549 167.154H808.34L781.923 127.696H709.515L693.297 95.4658L698.144 14.6924H727.822L731.813 89.0996ZM254.411 167.151H213.867L288.43 39.8564H318.077L254.411 167.151ZM456.149 167.151H415.605L435.94 39.8564H465.588L456.149 167.151ZM424.569 38.9971H369.898L359.89 67.4805H411.963L404.899 100.838H348.17L324.889 167.121H282.635L349.785 14.6924H429.258L424.569 38.9971ZM585.857 61.5762H613.89L624.121 92.248H593.776L604.45 133.695H573.885L566.093 92.248H535.526L532.105 61.5762H560.296L554.784 32.1318H578.287L585.857 61.5762ZM891.335 73.1797H891.233L891.265 73.1133L891.335 73.1797ZM324.888 0C329.67 6.69075e-05 332.901 1.22727 334.611 3.74707C336.322 6.3002 336.195 9.61609 334.168 13.7607C331.982 18.2371 328.53 22.0178 323.811 25.1016C319.091 28.1853 313.959 29.8096 308.701 29.8096C303.443 29.8095 300.086 28.2515 298.66 25.168V25.2012C297.235 22.1838 297.869 18.5029 300.402 14.2256C302.936 9.94816 306.421 6.66527 310.982 3.94629C315.48 1.29372 320.105 0 324.888 0ZM455.452 0C460.267 0 464.004 1.22727 466.76 3.74707C469.579 6.30018 470.846 9.61613 470.593 13.7607C470.308 18.2371 468.47 22.0178 465.081 25.1016C461.692 28.1851 457.226 29.8096 451.968 29.8096C446.71 29.8095 442.687 28.2516 439.963 25.168L439.932 25.2012C437.239 22.1838 436.289 18.5029 437.018 14.2256C437.746 9.94823 439.805 6.66525 443.226 3.94629C446.583 1.29365 450.638 2.72328e-05 455.452 0Z"
          fill={`url(#${gradientId})`}
        />
        <defs>
          <linearGradient
            id={gradientId}
            x1="-3.43865e-08"
            y1="85.8462"
            x2="1002.58"
            y2="164.248"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#E6F3FB" />
            <stop offset="1" stopColor="#B2CDFA" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute bottom-0 left-1/2 aspect-square w-[71%] -translate-x-1/2 translate-y-[6%]">
        <RiveComponent className="size-full" />
      </div>
    </div>
  );
}
