"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function SpecificationMobile() {
  const lang = useLang();
  const cocomateUrl = "/assets/cocomate/cocomate.png";
  const toyUrl = "/assets/cocomate/toy.png";
  const imageUrl =
    lang === LANGUAGES.EN
      ? "/assets/cocomate/specification-mobile-en.png"
      : "/assets/cocomate/specification-mobile-zh.png";

  return (
    <div className="mt-[min(1.86vw,8px)] flex w-full flex-col items-center justify-center py-[min(18.6vw,70px)] sm:hidden">
      <Image
        alt="cocomate"
        className="h-[min(6.05vw,26px)] w-[min(36.51vw,157px)]"
        height={26}
        src={cocomateUrl}
        width={157}
      />

      <div className="mb-[min(3.72vw,16px)] mt-[min(1.86vw,8px)] text-center text-[min(3.72vw,16px)] font-light leading-normal text-black">
        {t`智能 AI 陪伴玩具`}
      </div>

      <Image
        alt="toy"
        className="h-[min(60.47vw,260px)] w-[min(41.86vw,180px)]"
        height={260}
        src={toyUrl}
        width={180}
      />

      <div className="mt-[min(3.72vw,16px)] w-[min(88.84vw,382px)] text-[min(2.79vw,12px)] leading-normal text-black">
        <div className="flex h-[min(7.91vw,34px)] items-center bg-[#F5F6F8]">
          <span
            className={`${lang === LANGUAGES.EN ? "w-[134px]" : "w-[70px]"} pl-[min(3.72vw,16px)] font-bold`}
          >{t`产品尺寸`}</span>
          <span className="flex-1 pl-1 font-normal">{t`75*75*99.5mm`}</span>
        </div>
        <div className="flex h-[min(7.91vw,34px)] items-center bg-white">
          <span
            className={`${lang === LANGUAGES.EN ? "w-[134px]" : "w-[70px]"} pl-[min(3.72vw,16px)] font-bold`}
          >{t`包装尺寸`}</span>
          <span className="flex-1 pl-1 font-normal">{t`152*94.5*222mm`}</span>
        </div>
        <div className="flex h-[min(7.91vw,34px)] items-center bg-[#F5F6F8]">
          <span
            className={`${lang === LANGUAGES.EN ? "w-[134px]" : "w-[70px]"} pl-[min(3.72vw,16px)] font-bold`}
          >{t`产品材质`}</span>
          <span className="flex-1 pl-1 font-normal">
            {t`经 FDA 认证的食品级硅胶 & ABS`}
          </span>
        </div>
        <div className="flex h-[min(7.91vw,34px)] items-center bg-white">
          <span
            className={`${lang === LANGUAGES.EN ? "w-[134px]" : "w-[70px]"} pl-[min(3.72vw,16px)] font-bold`}
          >{t`包装材质`}</span>
          <span className="flex-1 pl-1 font-normal">
            {t`100%可回收纸盒及可降解甘蔗渣纸塑`}
          </span>
        </div>
        <div className="flex h-[min(7.91vw,34px)] items-center bg-[#F5F6F8]">
          <span
            className={`${lang === LANGUAGES.EN ? "w-[134px]" : "w-[70px]"} pl-[min(3.72vw,16px)] font-bold`}
          >{t`产品重量`}</span>
          <span className="flex-1 pl-1 font-normal">{t`165g`}</span>
        </div>
        <div className="flex h-[min(7.91vw,34px)] items-center bg-white">
          <span
            className={`${lang === LANGUAGES.EN ? "w-[134px]" : "w-[70px]"} pl-[min(3.72vw,16px)] font-bold`}
          >{t`电池信息`}</span>
          <span className="flex-1 pl-1 font-normal">{t`内置锂离子电池`}</span>
        </div>
        <div className="flex h-[min(7.91vw,34px)] items-center bg-[#F5F6F8]">
          <span
            className={`${lang === LANGUAGES.EN ? "w-[134px]" : "w-[70px]"} pl-[min(3.72vw,16px)] font-bold`}
          >{t`电池容量`}</span>
          <span className="flex-1 pl-1 font-normal">{t`3000mAh`}</span>
        </div>
        <div className="flex bg-white">
          <span
            className={`${lang === LANGUAGES.EN ? "w-[134px]" : "w-[70px]"} pl-[min(3.72vw,16px)] pt-6 font-bold`}
          >{t`硬件控制`}</span>
          <div className="flex-1 pb-[min(5.58vw,24px)] pl-[min(3.72vw,16px)] pt-[min(1.86vw,8px)]">
            <Image
              alt="specification"
              className="h-[min(55.58vw,239px)] w-[min(52.33vw,225px)]"
              height={239}
              src={imageUrl}
              width={225}
            />
          </div>
        </div>
        <div className="flex h-[min(7.91vw,34px)] items-center bg-[#F5F6F8]">
          <span
            className={`${lang === LANGUAGES.EN ? "w-[134px]" : "w-[70px]"} pl-[min(3.72vw,16px)] font-bold`}
          >{t`连接环境`}</span>
          <span className="flex-1 pl-1 font-normal">
            {t`支持 4G 蜂窝移动数据*及 2.4G 无线网络`}
          </span>
        </div>
      </div>

      <div className="mt-[min(3.72vw,16px)] w-[min(88.84vw,382px)] text-left text-[min(2.33vw,10px)] font-normal leading-[min(3.26vw,14px)] text-[#989898]">
        {t`*CocoMate 内置 4G 数据卡，4G 网络仅支持中国境内使用（不含香港、澳门及台湾地区）。`}
        {t`具体需根据当地运营商网络和业务部署情况确定是否支持。`}
      </div>
    </div>
  );
}
