import {
  ListAchievementProgressRequest,
  ListAchievementsRequest,
  ListAchievementTypeRequest,
} from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { listAchievementTypeExtra, pal } from "src/services";

/**
 * 获取成就列表
 * @param req 请求参数
 * @returns
 */
export const useAchievementList = (req: ListAchievementsRequest) => {
  const [state, listAchievements] = useQuery(pal.listAchievements, req);
  return [state, listAchievements] as const;
};

export const useAchievement = (achievementId: string) => {
  const [state, getAchievement] = useQuery(pal.getAchievement, { achievementId });

  return [state, getAchievement] as const;
};
/**
 * 获取成就分类列表
 * @param req 请求分类参数
 * @returns
 */
export const useAchievementTypeList = (req: ListAchievementTypeRequest) => {
  const [state, listAchievementTypes] = useQuery(pal.listAchievementType, req);
  return [state, listAchievementTypes] as const;
};

export const useAchievementTypeExtra = (req: ListAchievementTypeRequest) => {
  const [state, listAchievementsClass] = useQuery(listAchievementTypeExtra, req);

  return [state, listAchievementsClass] as const;
};

/**
 * 获取成就进度列表
 * @param req 成就进度列表请求参数
 * @returns
 */
export const useAchievementProgressList = (req: ListAchievementProgressRequest = {}) => {
  const [initState, achievementProgressList] = useQuery(pal.listAchievementProgress, req);

  const state = {
    ...initState,
    result: initState?.result
      ?.map((item) => ({
        ...item,
        vdName: item.virtualDevice?.name,
        achieveName: item.achievement?.name, // 成就名
        achieveType: item.achievementType?.name, // 成就类别
        achieveProgress: item.progress, // 成就进度
      }))
      .filter((item) => item.progress > 0),
  };

  return [state, achievementProgressList] as const;
};
