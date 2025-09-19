import { Shop as BaseShop } from "@haivivi/pms-sdk-ts-fetch";
import { mergeObject } from "@repo/ts-utils/object";
import { shopDefault } from "./data";
import { Shop } from "./type";

export const toShop = (data?: BaseShop): Shop => {
  const mergeData = mergeObject(shopDefault, data);

  return {
    lang: mergeData.langCode,
    tmallUrl: mergeData.tmallUrl,
    tmallQr: mergeData.tmallQr,
    tikTokCommand: mergeData.tikTokCommand,
    tikTokQr: mergeData.tikTokQr,
    officialUrl: mergeData.officialUrl,
    officialQr: mergeData.officialQr,
  };
};
