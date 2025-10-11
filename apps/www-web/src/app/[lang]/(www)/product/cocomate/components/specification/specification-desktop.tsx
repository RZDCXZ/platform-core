"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { cn } from "src/lib/utils";

export function SpecificationDesktop() {
  const lang = useLang();
  const cocomateUrl = "/assets/cocomate/cocomate.png";
  const toyUrl = "/assets/cocomate/toy.png";
  const imageUrl =
    lang === LANGUAGES.ZH
      ? "/assets/cocomate/specification-desktop-zh.svg"
      : "/assets/cocomate/specification-desktop-en.svg";

  return (
    <div className="mx-auto mt-[min(3.91vw,75px)] hidden w-full max-w-[1920px] flex-col items-center justify-center py-[min(4.17vw,80px)] sm:flex">
      <Image
        alt="cocomate"
        className="h-[min(2.60vw,50px)] w-[min(15.63vw,300px)]"
        height={50}
        src={cocomateUrl}
        width={300}
      />

      <div className="mb-[min(0.73vw,14px)] mt-[min(1.46vw,28px)] text-center text-[min(1.25vw,24px)] font-light leading-[1.75] text-black">
        {t`智能 AI 陪伴玩具`}
      </div>

      <Image
        alt="toy"
        className="h-[min(21.30vw,409px)] w-[min(17.5vw,336px)]"
        height={409}
        src={toyUrl}
        width={336}
      />

      <div className="mt-[min(1.82vw,35px)] w-[min(41.67vw,832px)] text-[min(1.04vw,20px)] leading-[1.3] text-black">
        <div className="flex h-[min(3.33vw,64px)] items-center bg-[#F5F6F8]">
          <span
            className={cn("pl-[min(2.08vw,40px)] font-bold", {
              "min-w-[min(12.5vw,240px)]": lang === LANGUAGES.EN,
            })}
          >{t`产品尺寸`}</span>
          <span
            className={cn(
              "pl-[min(3.13vw,60px)] font-light",
              lang === LANGUAGES.EN && "pl-[min(0.83vw,16px)]",
            )}
          >
            {t`75*75*99.5mm`}
          </span>
        </div>
        <div className="flex h-[min(3.33vw,64px)] items-center bg-white">
          <span
            className={cn("pl-[min(2.08vw,40px)] font-bold", {
              "min-w-[min(12.5vw,240px)]": lang === LANGUAGES.EN,
            })}
          >{t`包装尺寸`}</span>
          <span
            className={cn(
              "pl-[min(3.13vw,60px)] font-light",
              lang === LANGUAGES.EN && "pl-[min(0.83vw,16px)]",
            )}
          >
            {t`152*94.5*222mm`}
          </span>
        </div>
        <div className="flex h-[min(3.33vw,64px)] items-center bg-[#F5F6F8]">
          <span
            className={cn("pl-[min(2.08vw,40px)] font-bold", {
              "min-w-[min(12.5vw,240px)]": lang === LANGUAGES.EN,
            })}
          >{t`产品材质`}</span>
          <span
            className={cn(
              "pl-[min(3.13vw,60px)] font-light",
              lang === LANGUAGES.EN && "pl-[min(0.83vw,16px)]",
            )}
          >
            {t`经 FDA 认证的食品级硅胶 & ABS`}
          </span>
        </div>
        <div className="flex h-[min(3.33vw,64px)] items-center bg-white">
          <span
            className={cn("pl-[min(2.08vw,40px)] font-bold", {
              "min-w-[min(12.5vw,240px)]": lang === LANGUAGES.EN,
            })}
          >{t`包装材质`}</span>
          <span
            className={cn(
              "pl-[min(3.13vw,60px)] font-light",
              lang === LANGUAGES.EN && "pl-[min(0.83vw,16px)]",
            )}
          >
            {t`100%可回收纸盒及可降解甘蔗渣纸塑`}
          </span>
        </div>
        <div className="flex h-[min(3.33vw,64px)] items-center bg-[#F5F6F8]">
          <span
            className={cn("pl-[min(2.08vw,40px)] font-bold", {
              "min-w-[min(12.5vw,240px)]": lang === LANGUAGES.EN,
            })}
          >{t`产品重量`}</span>
          <span
            className={cn(
              "pl-[min(3.13vw,60px)] font-light",
              lang === LANGUAGES.EN && "pl-[min(0.83vw,16px)]",
            )}
          >{t`165g`}</span>
        </div>
        <div className="flex h-[min(3.33vw,64px)] items-center bg-white">
          <span
            className={cn("pl-[min(2.08vw,40px)] font-bold", {
              "min-w-[min(12.5vw,240px)]": lang === LANGUAGES.EN,
            })}
          >{t`电池信息`}</span>
          <span
            className={cn(
              "pl-[min(3.13vw,60px)] font-light",
              lang === LANGUAGES.EN && "pl-[min(0.83vw,16px)]",
            )}
          >
            {t`内置锂离子电池`}
          </span>
        </div>
        <div className="flex h-[min(3.33vw,64px)] items-center bg-[#F5F6F8]">
          <span
            className={cn("pl-[min(2.08vw,40px)] font-bold", {
              "min-w-[min(12.5vw,240px)]": lang === LANGUAGES.EN,
            })}
          >{t`电池容量`}</span>
          <span
            className={cn(
              "pl-[min(3.13vw,60px)] font-light",
              lang === LANGUAGES.EN && "pl-[min(0.83vw,16px)]",
            )}
          >{t`3000mAh`}</span>
        </div>
        <div className="flex bg-white">
          <span
            className={cn(
              "pl-[min(2.08vw,40px)] pt-[min(1.04vw,20px)] font-bold",
              {
                "min-w-[min(12.5vw,240px)]": lang === LANGUAGES.EN,
              },
            )}
          >{t`硬件控制`}</span>
          <div
            className={cn(
              "pb-[min(2.08vw,40px)] pl-[min(3.13vw,60px)] pt-[min(1.72vw,33px)]",
              lang === LANGUAGES.EN && "pl-[min(0.83vw,16px)]",
            )}
          >
            <Image
              alt="specification"
              className="h-[min(6.61vw,127px)] w-[min(32.29vw,620px)]"
              height={127}
              src={imageUrl}
              width={620}
            />
          </div>
        </div>
        <div className="flex h-[min(3.33vw,64px)] items-center bg-[#F5F6F8]">
          <span
            className={cn("pl-[min(2.08vw,40px)] font-bold", {
              "min-w-[min(12.5vw,240px)]": lang === LANGUAGES.EN,
            })}
          >{t`连接环境`}</span>
          <span
            className={cn(
              "pl-[min(3.13vw,60px)] font-light",
              lang === LANGUAGES.EN && "pl-[min(0.83vw,16px)]",
            )}
          >
            {t`支持 4G 蜂窝移动数据*及 2.4G 无线网络`}
          </span>
        </div>
      </div>

      <div className="mt-[min(1.25vw,24px)] w-[min(41.67vw,832px)] whitespace-nowrap text-left text-[min(0.63vw,12px)] font-normal leading-[min(0.94vw,18px)] text-[#989898]">
        {t`*CocoMate 内置 4G 数据卡，4G 网络仅支持中国境内使用（不含香港、澳门及台湾地区）。`}
        {t`具体需根据当地运营商网络和业务部署情况确定是否支持。`}
      </div>
    </div>
  );
}
