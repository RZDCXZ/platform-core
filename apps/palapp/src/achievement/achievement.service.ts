import {
  getAchievement,
  listAchievements,
  ListAchievementsData,
} from '@haivivi-platform/pal-sdk-ts';
import { Injectable } from '@nestjs/common';

import { PalAppListAchievementQuery } from './dto/list-achievement.dto';
import { PalAppAchievement } from './entities/achievement.entity';

export type ListAchievementResult = {
  list: PalAppAchievement[];
  count: number;
};

@Injectable()
export class AchievementService {
  async list(
    query: PalAppListAchievementQuery,
  ): Promise<ListAchievementResult> {
    const { startAt_gte, endAt_lte, ...rest } = query;
    const res = await listAchievements({
      query: {
        ...rest,
        ...(startAt_gte && { startAt_gte: startAt_gte.toISOString() }),
        ...(endAt_lte && { endAt_lte: endAt_lte.toISOString() }),
      },
    } as ListAchievementsData);
    const list = res.data.map((achievement) =>
      PalAppAchievement.transToInstance(achievement),
    );
    const count = Number(res.response.headers.get('x-total-count'));
    return { list, count };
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
