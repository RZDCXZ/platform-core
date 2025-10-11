import {
  HomePage as BaseHomePage,
  Leads as BaseLeads,
} from "@haivivi/pms-sdk-ts-fetch";
import { mergeObject } from "@repo/ts-utils/object";
import { getHomePageDefault } from "./data";
import { HomePage, Leads } from "./type";

export const toHomePage = (
  data: BaseHomePage | null,
  langCode?: string,
): HomePage => {
  const targetLang = data?.langCode || langCode || "zh";
  const mergeData = mergeObject(getHomePageDefault(targetLang), data);

  return {
    lang: mergeData.langCode,
    hero: mergeData.hero,
    feature: mergeData.feature,
    app: mergeData.app,
    comments: mergeData.comments,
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
