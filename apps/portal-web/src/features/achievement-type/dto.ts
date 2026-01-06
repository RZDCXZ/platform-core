import { AchievementType as BaseAchievementType } from "@haivivi/pal-sdk-ts-fetch";

import { AchievementType } from "./type";
export const toAchievementType = (
  data: BaseAchievementType,
): AchievementType => {
  return {
    id: data.id,
    createAt: data.createAt,
    createBy: data.createBy,
    updateAt: data.updateAt,
    updateBy: data.updateBy,
    name: data.name,
    displayOrder: data.displayOrder,
  };
};
