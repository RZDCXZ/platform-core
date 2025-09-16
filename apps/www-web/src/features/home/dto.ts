import {
  HomePage as BaseHomePage,
  Shop as BaseShop,
  Leads as BaseLeads,
} from "@haivivi/pms-sdk-ts-fetch";
import { mergeObject } from "@repo/ts-utils/object";
import { getHomePageDefault, shopDefault } from "./data";
import { HomePage, Leads, Shop } from "./type";

export const toHomePage = (data: BaseHomePage): HomePage => {
  const mergeData = mergeObject(getHomePageDefault(data.langCode), data);

  return {
    lang: mergeData.langCode,
    hero: mergeData.hero,
    feature: mergeData.feature,
    app: mergeData.app,
    comments: mergeData.comments,
  };
};

export const toShop = (data: BaseShop): Shop => {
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

export const toLeads = (data: BaseLeads): Leads => {
  return {
    id: data.id,
    createAt: data.createAt,
    updateAt: data.updateAt,
    createBy: data.createBy,
    updateBy: data.updateBy,
    email: data.email,
  };
};
