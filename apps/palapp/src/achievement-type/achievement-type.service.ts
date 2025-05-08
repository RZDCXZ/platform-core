import {
  getAchievementType,
  listAchievementType,
  ListAchievementTypeData,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppListAchievementTypeQuery } from "./dto/list-achievement-type.dto";
import { PalAppAchievementType } from "./entities/achievement-type.entity";

export type ListAchievementTypeResult = {
  list: PalAppAchievementType[];
  count?: number;
};

@Injectable()
export class AchievementTypeService {
  async list(
    query: PalAppListAchievementTypeQuery,
  ): Promise<ListAchievementTypeResult> {
    const res = await listAchievementType({ query } as ListAchievementTypeData);
    const list = res.data.map((achievementType) =>
      PalAppAchievementType.transToInstance(achievementType),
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

  async get(id: string): Promise<PalAppAchievementType> {
    const res = await getAchievementType({
      path: {
        achievementTypeId: id,
      },
    });
    return PalAppAchievementType.transToInstance(res.data);
  }
}
