import { i18n as i18nCore } from "@lingui/core";

import { messages as messagesEn } from "../locales/en/messages";
import { messages as messagesZh } from "../locales/zh/messages";

/**
 * Support lang config
 */
export const langs = [
  {
    label: "中文",
    value: "zh",
    messages: messagesZh,
  },
  {
    label: "English",
    value: "en",
    messages: messagesEn,
  },
];

/**
 * System default lang
 */
export const DEFAULT_LANG = langs[0].value;

/**
 * The only i18n from '\@lingui/core'
 */
export const i18n = i18nCore;
// init i18n
for (const item of langs) {
  i18n.load(item.value, item.messages);
}
i18n.activate(DEFAULT_LANG);

/**
 * Switch current lang
 * @param key - lang code
 */
export function switchLang(key: string): void {
  i18n.activate(key);
}
