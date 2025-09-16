import { LANGUAGES } from "src/lib/i18n";
import { ApplicationPage } from "./type";

export function getApplicationDefault(lang: string): ApplicationPage {
  return {
    download: {
      androidUrl: "https://static.haivivi.com/build/HaiviviPal_global_b141.apk",
      iosUrl: "https://apps.apple.com/us/app/haivivi-pal/id6504735196",
    },
    image: {
      conversationImageMobileUrl: "/assets/application/introduce-2-mobile.png",
      conversationImageWebUrl: "/assets/application/introduce-2.svg",
      progressImageMobileUrl: "/assets/application/introduce-1-mobile.png",
      progressImageWebUrl: "/assets/application/introduce-1.png",
    },
    material: {
      appImageMobileUrl:
        lang === LANGUAGES.EN
          ? "/assets/application/phone-en-mobile.png"
          : "/assets/application/phone-zh-mobile.png",
      appImageWebUrl:
        lang === LANGUAGES.EN
          ? "/assets/application/phone.svg"
          : "/assets/application/phone-zh.svg",
    },
    qr: {
      download:
        "https://static.haivivi.cn/bubblepal/1720102742740_4c7e7dd6.jpeg",
      downloadUrl:
        "https://static.haivivi.cn/bubblepal/1720102742740_4c7e7dd6.jpeg",
    },
    lang,
  };
}
