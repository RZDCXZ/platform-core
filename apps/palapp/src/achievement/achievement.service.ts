import {
  ListAchievementsRequest,
  CoreAPIClient as PalCoreAPIClient,
} from '@haivivi/pal-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

import { PalAppListAchievementQuery } from './dto/list-achievement.dto';
import { PalAppAchievement } from './entities/achievement.entity';

export type ListAchievementResult = {
  list: PalAppAchievement[];
  count: number;
};

@Injectable()
export class AchievementService {
  constructor(
    @Inject('PAL_CLIENT') private readonly palClient: PalCoreAPIClient,
  ) {}

  async list(
    query: PalAppListAchievementQuery,
  ): Promise<ListAchievementResult> {
    const { startAt_gte, endAt_lte, ...rest } = query;
    const res = await this.palClient.listAchievements({
      ...rest,
      ...(startAt_gte && { startAt_gte: startAt_gte.toISOString() }),
      ...(endAt_lte && { endAt_lte: endAt_lte.toISOString() }),
    } as ListAchievementsRequest);
    const list = res.data.map((achievement) =>
      PalAppAchievement.transToInstance(achievement),
    );
    const count = res.headers['x-total-count'];
    return { list, count };
  }

  async get(id: string): Promise<PalAppAchievement> {
    const res = await this.palClient.getAchievement({
      achievementId: id,
    });
    return PalAppAchievement.transToInstance(res.data);
  }
}
