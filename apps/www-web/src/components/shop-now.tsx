"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useWindowScroll } from "react-use";
import { useShopDialog } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

function ShopNowButton() {
  const lang = useLang();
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

            setShowDialog(true);
          }}
        >
          <Image
            alt="shopNow"
            className="h-[30px] w-[80px]"
            height={30}
            src={
              lang === LANGUAGES.EN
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
