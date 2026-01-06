import { Achievement as BaseAchievement } from "@haivivi/pal-sdk-ts-fetch";

import { Achievement } from "./type";
export const toAchievement = (data: BaseAchievement): Achievement => {
  return {
    id: data.id,
    createAt: data.createAt,
    createBy: data.createBy,
    updateAt: data.updateAt,
    updateBy: data.updateBy,
    name: data.name,
    summary: data.summary,
    detail: data.detail,
    badge: data.badge,
    badgeInactive: data.badgeInactive,
    displayOrder: data.displayOrder,
    achievementType: data.achievementType,
    matchingPrompt: data.matchingPrompt,
  };
};
