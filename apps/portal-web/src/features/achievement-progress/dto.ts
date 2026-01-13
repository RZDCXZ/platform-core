import type { AchievementProgress } from "./type";
import type { AchievementProgress as BaseAchievementProgress } from "@haivivi/pal-sdk-ts-fetch";

export function toAchievementProgress(
  achievementProgress: BaseAchievementProgress,
): AchievementProgress {
  return {
    status: achievementProgress.status,
    uid: achievementProgress.uid,
    userScope: achievementProgress.userScope,
    virtualDevice: achievementProgress.virtualDevice,
    achievement: achievementProgress.achievement,
    achievementType: achievementProgress.achievementType,
    progress: achievementProgress.progress,
    finishedNo: achievementProgress.finishedNo,
    id: achievementProgress.id,
    createAt: achievementProgress.createAt,
    updateAt: achievementProgress.updateAt,
    createBy: achievementProgress.createBy,
    updateBy: achievementProgress.updateBy,
  };
}

