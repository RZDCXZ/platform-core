import {
  ListAchievementTypeRequest,
  CoreAPIClient as PalCoreAPIClient,
} from '@haivivi/pal-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

import { PalAppListAchievementTypeQuery } from './dto/list-achievement-type.dto';
import { PalAppAchievementType } from './entities/achievement-type.entity';

export type ListAchievementTypeResult = {
  list: PalAppAchievementType[];
  count: number;
};

@Injectable()
export class AchievementTypeService {
  constructor(
    @Inject('PAL_CLIENT') private readonly palClient: PalCoreAPIClient,
  ) {}

  async list(
    query: PalAppListAchievementTypeQuery,
  ): Promise<ListAchievementTypeResult> {
    const res = await this.palClient.listAchievementType(
      query as ListAchievementTypeRequest,
    );
    const list = res.data.map((achievementType) =>
      PalAppAchievementType.transToInstance(achievementType),
    );
    const count = res.headers['x-total-count'];
    return { list, count };
  }

  async get(id: string): Promise<PalAppAchievementType> {
    const res = await this.palClient.getAchievementType({
      achievementTypeId: id,
    });
    return PalAppAchievementType.transToInstance(res.data);
  }
}
