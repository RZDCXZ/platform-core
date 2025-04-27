import { t } from "@lingui/macro";

interface ComponentProps {
  lang: string;
}

export default function ApplicationCards({ lang }: ComponentProps) {
  return (
    <div className="flex flex-col justify-center items-center w-full bg-white text-black">
      <div className="h-[54px] flex-shrink-0" />
      <div className=" flex justify-center items-center space-x-[84px] w-[1416px] h-[320px]">
        <Card
          image="/assets/application/multi-character.svg"
          lang={lang}
          subtitle={t`全天候情绪陪伴`}
          title={t`多重角色`}
        />
        <Card
          image="/assets/application/emergency-alert.svg"
          lang={lang}
          subtitle={t`随时关注情绪健康`}
          title={t`安全预警`}
        />
        <Card
          image="/assets/application/growth-report.svg"
          lang={lang}
          subtitle={t`记录和总结对话主题`}
          title={t`对话报告`}
        />
      </div>
    </div>
  );
}

export function Card({
  image,
  title,
  subtitle,
  lang,
}: {
  image: string;
  title: string;
  subtitle: string;
  lang: string;
}) {
  return (
    <div className="w-[416px] h-[320px] rounded-[30px] bg-[#F9F9F9] flex flex-col justify-end items-center flex-shrink-0">
      <div
        className=" w-[200px] h-[150px] flex-shrink-0"
        style={{
          backgroundImage: `url(${image})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
        }}
      />
      <div className="h-5 flex-shrink-0" />
      <div className="font-bold text-[24px] leading-[42px] text-center w-full relative h-5">
        {title}
      </div>
      <div className="h-6 flex-shrink-0" />
      <div
        className={`${lang === "en" ? "font-light" : "font-normal"} text-center text-[20px] leading-[26px] w-full`}
      >
        {subtitle}
      </div>
      <div className="h-10 flex-shrink-0" />
    </div>
  );
}
