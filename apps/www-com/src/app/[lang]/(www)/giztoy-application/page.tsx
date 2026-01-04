import { mergeObject } from "@repo/ts-utils/object";
import { Header } from "src/components/header";

import { LANGUAGES } from "src/lib/i18n";
import { getGiztoyApplicationData } from "./action";
import GiztoyApplicationDesktop from "./desktop";
import GiztoyApplicationLargeDesktop from "./large-desktop";
import GiztoyApplicationMobile from "./mobile";
import GiztoyApplicationTablet from "./tablet";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

export default async function GiztoyApplication(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  // 获取当前语言和其他语言的数据
  const giztoyPrimary = await getGiztoyApplicationData(lang);
  const giztoySecondary = await getGiztoyApplicationData(
    lang === LANGUAGES.ZH ? LANGUAGES.EN : LANGUAGES.ZH,
  );

  // 默认数据
  const giztoyDefault = {
    qr: {
      download: "",
      downloadUrl: "",
    },
    download: {
      androidUrl: "",
      iosUrl: "",
    },
    slogan:
      lang === LANGUAGES.EN ? "Unlocking the future of play" : "解锁玩乐新纪元",
  };

  // 合并数据：当前语言 > 其他语言 > 默认数据
  const mergeGiztoy = mergeObject(
    giztoyDefault,
    giztoySecondary,
    giztoyPrimary,
  );

  return (
    <div className="w-full overflow-hidden" id="giztoy-page">
      <Header initTextWhite={false} />
      <GiztoyApplicationLargeDesktop giztoyData={mergeGiztoy} />
      <GiztoyApplicationDesktop giztoyData={mergeGiztoy} />
      <GiztoyApplicationTablet giztoyData={mergeGiztoy} />
      <GiztoyApplicationMobile giztoyData={mergeGiztoy} />
    </div>
  );
}
