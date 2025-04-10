"use client";

import { useEffect, useState } from "react";

import Image from "next/image";

import { useWindowSizeContext } from "src/contexts";

interface ComponentProps {
  dict: any;
  lang: string;
}

export function ProductSpecification({ dict, lang }: ComponentProps) {
  const { scale } = useWindowSizeContext();

  const [bannerHeight, setBannerHeight] = useState(1300);

  useEffect(() => {
    setBannerHeight(1300 * (scale || 1));
  }, [scale]);
  return (
    <div
      className=" customMobile:hidden w-full bg-white  text-black font-poppins overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex flex-col justify-center items-center w-full h-full"
        style={{ scale, transformOrigin: "start" }}
      >
        <Image
          alt="bubblepal"
          className="w-[321px] h-[54px]"
          height={35}
          src="/assets/specification/bubblepal.svg"
          width={213}
        />

        <div className="h-3 flex-shrink-0" />

        <span className=" font-normal text-[24px] leading-9">
          {dict["Product Specification subtitle"]}
        </span>

        <div className="h-12 flex-shrink-0" />

        <div className="w-[940px] h-[246px] relative flex-shrink-0">
          <div
            className=" absolute top-0 w-full h-full z-10"
            style={{ boxShadow: "inset 0 15px 10px -5px white" }}
          />
          <Image
            alt="specifications"
            className=" absolute top-0 left-0 z-0"
            height={246}
            src="/assets/specification/specifications.svg"
            width={940}
          />
        </div>
        <div className="h-5 flex-shrink-0" />
        <div className="flex justify-center items-center">
          <div className="w-4 h-4 rounded-full border-2 border-[#FFCFE5] bg-[#E291B5]" />
          <div className="w-2" />
          <div className="w-4 h-4 rounded-full border-2 border-[#FEB31A] bg-[#79C8EB]" />
          <div className="w-2" />
          <div className="w-4 h-4 rounded-full border-2 border-[#838383] bg-[#FFDC27]" />
          <div className="w-2" />
          <div className="w-4 h-4 rounded-full border-2 border-[#2CADE4] bg-[#EC655C]" />
          <div className="w-2" />
          <div className="w-4 h-4 rounded-full border-2 border-[#955AC3] bg-[#72C4B0]" />
        </div>

        <div className="h-12 flex-shrink-0" />

        <table
          className={`table-fixed ${lang === "en" ? "w-[872px]" : "w-[634px]"}`}
        >
          <colgroup>
            <col className={lang === "en" ? "w-[240px]" : "w-[138px]"} />
            <col />
          </colgroup>
          <tbody>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className=" font-bold text-base leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Product Size"]}
                </span>
              </td>
              <td className="font-light text-base leading-[48px]">
                <span>53*57*40mm</span>
              </td>
            </tr>
            <tr className="h-12 bg-white">
              <td className=" font-bold text-base leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Package Size"]}
                </span>
              </td>
              <td className="font-light text-base leading-[48px]">
                <span>112*182*52mm</span>
              </td>
            </tr>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className=" font-bold text-base leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Product Materials"]}
                </span>
              </td>
              <td className="font-light text-base leading-[48px]">
                <span>
                  {dict["Product Specification Product Materials content"]}
                </span>
              </td>
            </tr>
            <tr className="h-12 bg-white">
              <td className=" font-bold text-base leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Package Materials"]}
                </span>
              </td>
              <td className="font-light text-base leading-[48px]">
                <span>
                  {dict["Product Specification Package Materials content"]}
                </span>
              </td>
            </tr>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className=" font-bold text-base leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Product weight"]}
                </span>
              </td>
              <td className=" font-light text-base leading-[48px]">
                <span>
                  {dict["Product Specification Product weight content"]}
                </span>
              </td>
            </tr>
            <tr className="h-12 bg-white">
              <td className=" font-bold text-base leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Battery"]}
                </span>
              </td>
              <td className="font-light text-base leading-[48px]">
                <span>{dict["Product Specification Battery content"]}</span>
              </td>
            </tr>
            <tr className="h-12 bg-[#F5F6F8]">
              <td className=" font-bold text-base leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Standby Time"]}
                </span>
              </td>
              <td className="font-light text-base leading-[48px]">
                <span>
                  {dict["Product Specification Standby Time content"]}
                </span>
              </td>
            </tr>
            <tr className=" bg-white">
              <td className=" font-bold text-base leading-[48px]" />
              <td className=" font-light text-base leading-[48px]">
                <div className="h-4" />
                {lang === "en" ? (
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
              <td className=" font-bold text-base leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Connection environment"]}
                </span>
              </td>
              <td className="font-light text-base leading-[48px]">
                <span>
                  {dict["Product Specification Connection environment content"]}
                </span>
              </td>
            </tr>
            <tr className="h-12 bg-white align-top">
              <td className=" font-bold text-base leading-[48px]">
                <div className="pl-6">
                  {dict["Product Specification Operating environment"]}
                </div>
              </td>
              <td className="font-light text-sm leading-[28px]">
                <div className="h-2" />
                <div>
                  <span className=" font-bold">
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
                  <span className=" font-bold">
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
                  <span className=" font-bold">
                    {dict["Product Specification Relative humidity"]}:{" "}
                  </span>
                  <span>
                    {dict["Product Specification Relative humidity content"]}
                  </span>
                </div>
                <div>
                  <span className=" font-bold">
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
              <td className=" font-bold text-base leading-[48px]">
                <span className="pl-6">
                  {dict["Product Specification Contents of the package"]}
                </span>
              </td>
              <td className="font-light text-base leading-[48px]">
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

export function ProductSpecificationMobile({ dict, lang }: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1440);
  useEffect(() => {
    setBannerHeight(1440 * (scale || 1));
  }, [scale]);
  return (
    <div
      className=" customDesktop:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full flex flex-col justify-start items-center text-black"
        style={{ scale, transformOrigin: "top" }}
      >
        <Image
          alt="bubblepal"
          className="w-[150px] h-6"
          height={24}
          src="/assets/specification/bubblepal.svg"
          width={150}
        />
        <div className="h-2 flex-shrink-0" />
        <div className="text-base leading-6 font-normal">
          {lang === "en" ? "AI companion toy" : "智能AI陪伴玩具"}
        </div>
        <div className="h-6 flex-shrink-0" />
        <div className="w-[380px] h-[465px] rounded-[20px] overflow-hidden">
          <Image
            alt="bg"
            className="w-full h-full"
            height={465}
            src="/assets/specification/mobile-bg.png"
            width={380}
          />
        </div>
        <div className="h-6 flex-shrink-0" />
        <table className="table-fixed w-[382px] h-[769px]">
          <colgroup>
            <col className={lang === "en" ? "w-[168px]" : "w-20"} />
            <col />
          </colgroup>
          <tbody>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className=" font-bold text-[12px] leading-9">
                <span className="pl-2">
                  {dict["Product Specification Product Size"]}
                </span>
              </td>
              <td className="font-light text-[12px] leading-9">
                <span>53*57*40mm</span>
              </td>
            </tr>
            <tr className="h-9 bg-white">
              <td className=" font-bold text-[12px] leading-9">
                <span className="pl-2">
                  {dict["Product Specification Package Size"]}
                </span>
              </td>
              <td className="font-light text-[12px] leading-9">
                <span>112*182*52mm</span>
              </td>
            </tr>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className=" font-bold text-[12px] leading-9">
                <span className="pl-2">
                  {dict["Product Specification Product Materials"]}
                </span>
              </td>
              <td className="font-light text-[12px] leading-9">
                <span>
                  {dict["Product Specification Product Materials content"]}
                </span>
              </td>
            </tr>
            <tr className="h-9 bg-white">
              <td className=" font-bold text-[12px] leading-9 align-top">
                <span className="pl-2">
                  {dict["Product Specification Package Materials"]}
                </span>
              </td>
              <td className="font-light text-[12px] leading-[18px] py-2">
                <span>
                  {dict["Product Specification Package Materials content"]}
                </span>
              </td>
            </tr>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className=" font-bold text-[12px] leading-9">
                <span className="pl-2">
                  {dict["Product Specification Product weight"]}
                </span>
              </td>
              <td className=" font-light text-[12px] leading-9">
                <span>
                  {dict["Product Specification Product weight content"]}
                </span>
              </td>
            </tr>
            <tr className="h-9 bg-white">
              <td className=" font-bold text-[12px] leading-9">
                <span className="pl-2">
                  {dict["Product Specification Battery"]}
                </span>
              </td>
              <td className="font-light text-[12px] leading-9">
                <span>{dict["Product Specification Battery content"]}</span>
              </td>
            </tr>
            <tr className="h-9 bg-[#F5F6F8]">
              <td className=" font-bold text-[12px] leading-9">
                <span className="pl-2">
                  {dict["Product Specification Standby Time"]}
                </span>
              </td>
              <td className="font-light text-[12px] leading-9">
                <span>
                  {dict["Product Specification Standby Time content"]}
                </span>
              </td>
            </tr>
            <tr className=" bg-white">
              <td className=" font-bold pl-2 text-[12px] leading-9 align-top">
                {lang === "en" ? "Hardware control" : "使用说明"}
              </td>
              <td className=" font-light text-[12px] leading-9">
                {lang === "en" ? (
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
              <td className=" font-bold text-[12px] leading-9">
                <span className="pl-2">
                  {lang === "en"
                    ? "Connect environment"
                    : dict["Product Specification Connection environment"]}
                </span>
              </td>
              <td className="font-light text-[12px] leading-9">
                <span>
                  {dict["Product Specification Connection environment content"]}
                </span>
              </td>
            </tr>
            <tr className="h-9 bg-white align-top">
              <td className=" font-bold text-[12px] leading-9">
                <div className="pl-2">
                  {lang === "en"
                    ? "Operate environment"
                    : dict["Product Specification Operating environment"]}
                </div>
              </td>
              <td className="font-light text-[10px] leading-[16px]">
                <div className="h-2" />
                <div>
                  <div className=" font-bold">
                    {lang === "en"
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
                  <div className=" font-bold">
                    {lang === "en"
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
                  <div className=" font-bold">
                    {dict["Product Specification Relative humidity"]}:{" "}
                  </div>
                  <div>
                    {dict["Product Specification Relative humidity content"]}
                  </div>
                </div>
                <div className="h-2" />
                <div>
                  <div className=" font-bold">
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
              <td className=" font-bold text-[12px] leading-9 align-top">
                <span className="pl-2">
                  {lang === "en"
                    ? "Package Contents"
                    : dict["Product Specification Contents of the package"]}
                </span>
              </td>
              <td className="font-light text-[12px] leading-[18px] py-2">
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
