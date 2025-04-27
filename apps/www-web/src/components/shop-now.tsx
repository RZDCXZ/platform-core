"use client";

import { useEffect, useState } from "react";

import Image from "next/image";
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
          className=" customDesktop:hidden fixed z-30 bottom-10 left-1/2 -translate-x-1/2 w-[300px] h-14 bg-black rounded-full flex justify-center items-center"
          onClick={() => {
            setShowDialog(true);
          }}
        >
          <Image
            alt="shopNow"
            className="w-[80px] h-[30px]"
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
