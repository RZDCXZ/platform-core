import { settings } from "src/config";
import { LANGUAGES } from "src/lib/i18n";
import { BubblepalPage } from "./type";

const domain = settings.static.endpoint;

export function getBubblepalDefault(lang: string): BubblepalPage {
  return {
    hero: {
      videoUrl:
        lang === LANGUAGES.ZH
          ? `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_zh.webm`
          : `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_en.webm`,
    },
    lang: lang,
  };
}
