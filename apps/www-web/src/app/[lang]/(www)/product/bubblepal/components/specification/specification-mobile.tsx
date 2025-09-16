"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface ComponentProps {
  dict: any;
}

export function ProductSpecificationMobile({ dict }: ComponentProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1440);
  useEffect(() => {
    setBannerHeight(1440 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex w-full flex-col items-center justify-start text-black"
        style={{ scale, transformOrigin: "top" }}
      >
        <Image
          alt="bubblepal"
          className="h-6 w-[150px]"
          height={24}
          src="/assets/specification/bubblepal.svg"
          width={150}
        />
        <div className="h-2 shrink-0" />
        <div className="text-base font-normal leading-6">
          {lang === LANGUAGES.EN ? "AI companion toy" : "智能AI陪伴玩具"}
        </div>
        <div className="h-6 shrink-0" />
        <div className="h-[465px] w-[380px] overflow-hidden rounded-[20px]">
          <Image
            alt="bg"
            className="size-full"
            height={465}
            src="/assets/specification/mobile-bg.png"
            width={380}
          />
        </div>
        <div className="h-6 shrink-0" />
        <table className="h-[769px] w-[382px] table-fixed">
          <colgroup>
            <col className={lang === LANGUAGES.EN ? "w-[168px]" : "w-20"} />
            <col />
          </colgroup>
          <tbody>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className="text-[12px] font-bold leading-9">
                <span className="pl-2">
                  {dict["Product Specification Product Size"]}
                </span>
              </td>
              <td className="text-[12px] font-light leading-9">
                <span>53*57*40mm</span>
              </td>
            </tr>
            <tr className="h-9 bg-white">
              <td className="text-[12px] font-bold leading-9">
                <span className="pl-2">
                  {dict["Product Specification Package Size"]}
                </span>
              </td>
              <td className="text-[12px] font-light leading-9">
                <span>112*182*52mm</span>
              </td>
            </tr>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className="text-[12px] font-bold leading-9">
                <span className="pl-2">
                  {dict["Product Specification Product Materials"]}
                </span>
              </td>
              <td className="text-[12px] font-light leading-9">
                <span>
                  {dict["Product Specification Product Materials content"]}
                </span>
              </td>
            </tr>
            <tr className="h-9 bg-white">
              <td className="align-top text-[12px] font-bold leading-9">
                <span className="pl-2">
                  {dict["Product Specification Package Materials"]}
                </span>
              </td>
              <td className="py-2 text-[12px] font-light leading-[18px]">
                <span>
                  {dict["Product Specification Package Materials content"]}
                </span>
              </td>
            </tr>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className="text-[12px] font-bold leading-9">
                <span className="pl-2">
                  {dict["Product Specification Product weight"]}
                </span>
              </td>
              <td className="text-[12px] font-light leading-9">
                <span>
                  {dict["Product Specification Product weight content"]}
                </span>
              </td>
            </tr>
            <tr className="h-9 bg-white">
              <td className="text-[12px] font-bold leading-9">
                <span className="pl-2">
                  {dict["Product Specification Battery"]}
                </span>
              </td>
              <td className="text-[12px] font-light leading-9">
                <span>{dict["Product Specification Battery content"]}</span>
              </td>
            </tr>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className="text-[12px] font-bold leading-9">
                <span className="pl-2">
                  {dict["Product Specification Standby Time"]}
                </span>
              </td>
              <td className="text-[12px] font-light leading-9">
                <span>
                  {dict["Product Specification Standby Time content"]}
                </span>
              </td>
            </tr>
            <tr className="bg-white">
              <td className="pl-2 align-top text-[12px] font-bold leading-9">
                {lang === LANGUAGES.EN ? "Hardware control" : "使用说明"}
              </td>
              <td className="text-[12px] font-light leading-9">
                {lang === LANGUAGES.EN ? (
                  <Image
                    alt="introduce"
                    height={214}
                    src="/assets/specification/introduce-mobile-en.png"
                    width={236}
                  />
                ) : (
                  <Image
                    alt="introduce"
                    height={213}
                    src="/assets/specification/introduce-mobile-zh.png"
                    width={300}
                  />
                )}
              </td>
            </tr>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className="text-[12px] font-bold leading-9">
                <span className="pl-2">
                  {lang === LANGUAGES.EN
                    ? "Connect environment"
                    : dict["Product Specification Connection environment"]}
                </span>
              </td>
              <td className="text-[12px] font-light leading-9">
                <span>
                  {dict["Product Specification Connection environment content"]}
                </span>
              </td>
            </tr>
            <tr className="h-9 bg-white align-top">
              <td className="text-[12px] font-bold leading-9">
                <div className="pl-2">
                  {lang === LANGUAGES.EN
                    ? "Operate environment"
                    : dict["Product Specification Operating environment"]}
                </div>
              </td>
              <td className="text-[10px] font-light leading-[16px]">
                <div className="h-2" />
                <div>
                  <div className="font-bold">
                    {lang === LANGUAGES.EN
                      ? "Operating temperature:"
                      : dict["Product Specification Operating temperature"]}
                  </div>
                  <div>
                    {
                      dict[
                      "Product Specification Operating temperature content"
                      ]
                    }
                  </div>
                </div>
                <div className="h-2" />
                <div>
                  <div className="font-bold">
                    {lang === LANGUAGES.EN
                      ? "Non-operating storage temperature:"
                      : dict[
                      "Product Specification Non-operating storage temperature"
                      ]}
                  </div>
                  <div>
                    {
                      dict[
                      "Product Specification Non-operating storage temperature content"
                      ]
                    }
                  </div>
                </div>
                <div className="h-2" />
                <div>
                  <div className="font-bold">
                    {dict["Product Specification Relative humidity"]}:{" "}
                  </div>
                  <div>
                    {dict["Product Specification Relative humidity content"]}
                  </div>
                </div>
                <div className="h-2" />
                <div>
                  <div className="font-bold">
                    {dict["Product Specification Operating altitude"]}:{" "}
                  </div>
                  <div>
                    {dict["Product Specification Operating altitude content"]}
                  </div>
                </div>
                <div className="h-2" />
              </td>
            </tr>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className="align-top text-[12px] font-bold leading-9">
                <span className="pl-2">
                  {lang === LANGUAGES.EN
                    ? "Package Contents"
                    : dict["Product Specification Contents of the package"]}
                </span>
              </td>
              <td className="py-2 text-[12px] font-light leading-[18px]">
                <span>
                  {
                    dict[
                    "Product Specification Contents of the package content"
                    ]
                  }
                </span>
              </td>
            </tr>
          </tbody>
        </table>
        <div className="h-[80px]" />
      </div>
    </div>
  );
}
