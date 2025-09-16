import { t } from "@lingui/macro";
import { LANGUAGES, useLang } from "src/lib/i18n";

export default function ApplicationCards() {
  return (
    <div className="flex w-full flex-col items-center justify-center bg-white text-black">
      <div className="h-[54px] shrink-0" />
      <div className="flex h-[320px] w-[1416px] items-center justify-center space-x-[84px]">
        <Card
          image="/assets/application/multi-character.svg"
          subtitle={t`全天候情绪陪伴`}
          title={t`多重角色`}
        />
        <Card
          image="/assets/application/emergency-alert.svg"
          subtitle={t`随时关注情绪健康`}
          title={t`安全预警`}
        />
        <Card
          image="/assets/application/growth-report.svg"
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
}: {
  image: string;
  title: string;
  subtitle: string;
}) {
  const lang = useLang();
  return (
    <div className="flex h-[320px] w-[416px] shrink-0 flex-col items-center justify-end rounded-[30px] bg-[#F9F9F9]">
      <div
        className="h-[150px] w-[200px] shrink-0"
        style={{
          backgroundImage: `url(${image})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
        }}
      />
      <div className="h-5 shrink-0" />
      <div className="relative h-5 w-full text-center text-[24px] font-bold leading-[42px]">
        {title}
      </div>
      <div className="h-6 shrink-0" />
      <div
        className={`${lang === LANGUAGES.EN ? "font-light" : "font-normal"} w-full text-center text-[20px] leading-[26px]`}
      >
        {subtitle}
      </div>
      <div className="h-10 shrink-0" />
    </div>
  );
}
