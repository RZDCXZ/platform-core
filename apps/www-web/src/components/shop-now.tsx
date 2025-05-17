"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useWindowScroll } from "react-use";
import { useShopDialog } from "src/contexts";

interface ComponentProps {
  lang: string;
}

function ShopNowButton({ lang }: ComponentProps) {
  const { y } = useWindowScroll();
  const [isShow, setIsShow] = useState(false);
  const { setIsShow: setShowDialog } = useShopDialog();
  useEffect(() => {
    if (y > 800) setIsShow(true);
    else setIsShow(false);
  }, [y]);
  return (
    <>
      {isShow ? (
        <div
          className="customDesktop:hidden fixed bottom-10 left-1/2 z-30 flex h-14 w-[300px] -translate-x-1/2 items-center justify-center rounded-full bg-black"
          onClick={() => {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-call -- 历史遗留问题
            setShowDialog(true);
          }}
        >
          <Image
            alt="shopNow"
            className="h-[30px] w-[80px]"
            height={30}
            src={
              lang === "en"
                ? "/assets/art-fonts-svg/shop-now-en.svg"
                : "/assets/art-fonts-svg/shop-now-zh.svg"
            }
            width={80}
          />
        </div>
      ) : null}
    </>
  );
}

export default ShopNowButton;
