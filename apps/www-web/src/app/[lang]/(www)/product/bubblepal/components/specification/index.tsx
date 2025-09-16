"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface ComponentProps {
  dict: any;
}

export function ProductSpecification({ dict }: ComponentProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();

  const [bannerHeight, setBannerHeight] = useState(1300);

  useEffect(() => {
    setBannerHeight(1300 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customMobile:hidden font-poppins w-full overflow-hidden bg-white text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-center"
        style={{ scale, transformOrigin: "start" }}
      >
        <Image
          alt="bubblepal"
          className="h-[54px] w-[321px]"
          height={35}
          src="/assets/specification/bubblepal.svg"
          width={213}
        />

        <div className="h-3 shrink-0" />

        <span className="text-[24px] font-normal leading-9">
          {dict["Product Specification subtitle"]}
        </span>

        <div className="h-12 shrink-0" />

        <div className="relative h-[246px] w-[940px] shrink-0">
          <div
            className="absolute top-0 z-10 size-full"
            style={{ boxShadow: "inset 0 15px 10px -5px white" }}
          />
          <Image
            alt="specifications"
            className="absolute left-0 top-0 z-0"
            height={246}
            src="/assets/specification/specifications.svg"
            width={940}
          />
        </div>
        <div className="h-5 shrink-0" />
        <div className="flex items-center justify-center">
          <div className="size-4 rounded-full border-2 border-[#FFCFE5] bg-[#E291B5]" />
          <div className="w-2" />
          <div className="size-4 rounded-full border-2 border-[#FEB31A] bg-[#79C8EB]" />
          <div className="w-2" />
          <div className="size-4 rounded-full border-2 border-[#838383] bg-[#FFDC27]" />
          <div className="w-2" />
          <div className="size-4 rounded-full border-2 border-[#2CADE4] bg-[#EC655C]" />
          <div className="w-2" />
          <div className="size-4 rounded-full border-2 border-[#955AC3] bg-[#72C4B0]" />
        </div>

        <div className="h-12 shrink-0" />

        <table
          className={`table-fixed ${lang === LANGUAGES.EN ? "w-[872px]" : "w-[634px]"}`}
        >
          <colgroup>
            <col className={lang === LANGUAGES.EN ? "w-[240px]" : "w-[138px]"} />
            <col />
          </colgroup>
          <tbody>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className="text-base font-bold leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Product Size"]}
                </span>
              </td>
              <td className="text-base font-light leading-[48px]">
                <span>53*57*40mm</span>
              </td>
            </tr>
            <tr className="h-12 bg-white">
              <td className="text-base font-bold leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Package Size"]}
                </span>
              </td>
              <td className="text-base font-light leading-[48px]">
                <span>112*182*52mm</span>
              </td>
            </tr>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className="text-base font-bold leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Product Materials"]}
                </span>
              </td>
              <td className="text-base font-light leading-[48px]">
                <span>
                  {dict["Product Specification Product Materials content"]}
                </span>
              </td>
            </tr>
            <tr className="h-12 bg-white">
              <td className="text-base font-bold leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Package Materials"]}
                </span>
              </td>
              <td className="text-base font-light leading-[48px]">
                <span>
                  {dict["Product Specification Package Materials content"]}
                </span>
              </td>
            </tr>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className="text-base font-bold leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Product weight"]}
                </span>
              </td>
              <td className="text-base font-light leading-[48px]">
                <span>
                  {dict["Product Specification Product weight content"]}
                </span>
              </td>
            </tr>
            <tr className="h-12 bg-white">
              <td className="text-base font-bold leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Battery"]}
                </span>
              </td>
              <td className="text-base font-light leading-[48px]">
                <span>{dict["Product Specification Battery content"]}</span>
              </td>
            </tr>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className="text-base font-bold leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Standby Time"]}
                </span>
              </td>
              <td className="text-base font-light leading-[48px]">
                <span>
                  {dict["Product Specification Standby Time content"]}
                </span>
              </td>
            </tr>
            <tr className="bg-white">
              <td className="text-base font-bold leading-[48px]" />
              <td className="text-base font-light leading-[48px]">
                <div className="h-4" />
                {lang === LANGUAGES.EN ? (
                  <Image
                    alt="introduce"
                    height={140}
                    src="/assets/specification/introduce.svg"
                    width={612}
                  />
                ) : (
                  <Image
                    alt="introduce"
                    height={140}
                    src="/assets/specification/introduce-zh.svg"
                    width={470}
                  />
                )}
                <div className="h-4" />
              </td>
            </tr>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className="text-base font-bold leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Connection environment"]}
                </span>
              </td>
              <td className="text-base font-light leading-[48px]">
                <span>
                  {dict["Product Specification Connection environment content"]}
                </span>
              </td>
            </tr>
            <tr className="h-12 bg-white align-top">
              <td className="text-base font-bold leading-[48px]">
                <div className="pl-6">
                  {dict["Product Specification Operating environment"]}
                </div>
              </td>
              <td className="text-sm font-light leading-[28px]">
                <div className="h-2" />
                <div>
                  <span className="font-bold">
                    {dict["Product Specification Operating temperature"]}:{" "}
                  </span>
                  <span>
                    {
                      dict[
                      "Product Specification Operating temperature content"
                      ]
                    }
                  </span>
                </div>
                <div>
                  <span className="font-bold">
                    {
                      dict[
                      "Product Specification Non-operating storage temperature"
                      ]
                    }
                    :{" "}
                  </span>
                  <span>
                    {
                      dict[
                      "Product Specification Non-operating storage temperature content"
                      ]
                    }
                  </span>
                </div>
                <div>
                  <span className="font-bold">
                    {dict["Product Specification Relative humidity"]}:{" "}
                  </span>
                  <span>
                    {dict["Product Specification Relative humidity content"]}
                  </span>
                </div>
                <div>
                  <span className="font-bold">
                    {dict["Product Specification Operating altitude"]}:{" "}
                  </span>
                  <span>
                    {dict["Product Specification Operating altitude content"]}
                  </span>
                </div>
                <div className="h-2" />
              </td>
            </tr>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className="text-base font-bold leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Contents of the package"]}
                </span>
              </td>
              <td className="text-base font-light leading-[48px]">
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

        <div className="h-[100px]" />
      </div>
    </div>
  );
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
