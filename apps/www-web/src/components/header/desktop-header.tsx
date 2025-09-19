import { t } from "@lingui/macro";
import Image from "next/image";
import { useState } from "react";
import { useLang } from "src/lib/i18n";
import { Language } from "../language";
import StoreButton from "../store-button";

interface DesktopHeaderProps {
  initTextWhite: boolean;
  opacity: number;
}

export function DesktopHeader({
  initTextWhite,
  opacity: _opacity,
}: DesktopHeaderProps) {
  const [isShowProducts, setIsShowProducts] = useState<boolean>(false);
  const opacity = isShowProducts ? 1 : _opacity;
  const backgroundColor = `rgba(255, 255, 255, ${_opacity})`;
  const lang = useLang();
  return (
    <div
      className="pointer-events-auto hidden w-full md:flex md:flex-col md:items-center md:justify-center"
      style={{ backgroundColor }}
    >
      <div className="flex w-full items-center justify-center">
        <div className="wide:px-[160px] max-w-(--breakpoint-desktop) flex h-[60px] w-full shrink-0 items-center justify-center px-[80px]">
          <div className="flex size-full items-center justify-between">
            <div className="flex h-full items-center justify-center">
              <div className="z-10 text-center">
                <a href={`/${lang}`}>
                  <Image
                    alt="logo"
                    height={20}
                    src="/assets/logo.svg"
                    width={91}
                  />
                </a>
              </div>
              <div
                className={`ml-[36px] flex h-full items-center space-x-[24px] text-[13px] font-light ${opacity < 1 ? "" : "text-black"} `}
              >
                <div
                  className="group h-full hover:cursor-default"
                  onMouseEnter={() => {
                    setIsShowProducts(true);
                  }}
                  onMouseLeave={() => {
                    setIsShowProducts(false);
                  }}
                >
                  <div className="relative z-10 flex h-full items-center group-hover:text-[#2CADE4]">{t`产品`}</div>
                  <div className="fixed inset-0 flex max-h-0 w-screen flex-col items-center justify-start overflow-hidden bg-white transition-[max-height] duration-200 ease-in-out group-hover:max-h-[232px]">
                    <div className="h-[60px] w-full shrink-0 border-b border-[#F5F5F5]" />
                    <div className="wide:px-[160px] max-w-(--breakpoint-desktop) w-full grow px-[80px] pb-6 pt-4">
                      <div className="flex size-full items-center gap-10 px-[150px]">
                        <a
                          className="flex h-full w-[120px] flex-col items-center gap-2"
                          href={`/${lang}/product/cocomate`}
                        >
                          <Image
                            width={104}
                            height={104}
                            src="/assets/product-icon/coco-mate.png"
                            alt="CocoMate"
                          />
                          <span className="text-center text-sm">CocoMate</span>
                        </a>
                        <a
                          className="flex h-full w-[120px] flex-col items-center gap-2"
                          href={`/${lang}/product/bubblepal`}
                        >
                          <Image
                            width={104}
                            height={104}
                            src="/assets/product-icon/bubble-pal.png"
                            alt="BubblePal"
                          />
                          <span className="text-center text-sm">BubblePal</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                <a
                  className="z-10 flex h-full items-center"
                  href={`/${lang}/application`}
                >
                  {t`应用下载`}
                </a>
                <a
                  className="z-10 flex h-full items-center"
                  href={`/${lang}/support`}
                >
                  {t`支持中心`}
                </a>
              </div>
            </div>
            <div className="flex space-x-[24px]">
              <StoreButton />
              <Language
                className="hidden text-[13px] md:block"
                whiteIcon={opacity < 1 && initTextWhite}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
