import { i18n as i18nCore } from "@lingui/core";

// 导入编译后的翻译文件
import { messages as messagesEn } from "../../locales/en/messages";
import { messages as messagesZh } from "../../locales/zh/messages";

// 语言码常量定义
export const LANGUAGES = {
  ZH: "zh",
  EN: "en",
} as const;

export const langs = [
  {
    label: "中文",
    value: LANGUAGES.ZH,
    messages: messagesZh,
  },
  {
    label: "English",
    value: LANGUAGES.EN,
    messages: messagesEn,
  },
];

// 系统默认语言
export const DEFAULT_LANG = langs[0].value;

export const i18n = i18nCore;

// 在模块初始化时加载所有语言的翻译
for (const item of langs) {
  i18n.load(item.value, item.messages);
}
i18n.activate(DEFAULT_LANG);

// 切换语言
export function switchLang(key: string): void {
  i18n.activate(key);
}
