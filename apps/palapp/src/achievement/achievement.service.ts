import {
  getAchievement,
  listAchievements,
  ListAchievementsData,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppListAchievementQuery } from "./dto/list-achievement.dto";
import { PalAppAchievement } from "./entities/achievement.entity";

export type ListAchievementResult = {
  list: PalAppAchievement[];
  count?: number;
};

@Injectable()
export class AchievementService {
  async list(
    query: PalAppListAchievementQuery,
  ): Promise<ListAchievementResult> {
    const res = await listAchievements({
      query,
    } as ListAchievementsData);
    const list = res.data.map((achievement) =>
      PalAppAchievement.transToInstance(achievement),
    );
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }

  async get(id: string): Promise<PalAppAchievement> {
    const res = await getAchievement({
      path: {
        achievementId: id,
      },
    });
    return PalAppAchievement.transToInstance(res.data);
  }
}
