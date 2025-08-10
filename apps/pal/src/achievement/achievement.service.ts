import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import {
  buildMongooseQuery,
  genAggGroupId,
  genSort,
  unWindGroupId,
} from "src/lib/mongoose-helper";

import { ListAchievementQuery } from "@repo/shared-module/achievement/dto/list-achievement.dto";
import { AggregateAchievementDto } from "./dto/aggregate-achievement.dto";
import { CreateAchievementDto } from "./dto/create-achievement.dto";
import { UpdateAchievementDto } from "./dto/update-achievement.dto";
import { AchievementAggregateResult } from "./entities/achievement.aggregate.entity";
import {
  Achievement,
  AchievementDocument,
} from "./entities/achievement.entity";

const changeDto = (
  obj: CreateAchievementDto | UpdateAchievementDto | ListAchievementQuery,
) => {
  const { achievementTypeId, ...rest } = obj;
  return {
    ...rest,
    ...(achievementTypeId && { achievementType: achievementTypeId }),
  };
};

@Injectable()
export class AchievementService {
  constructor(
    @InjectModel(Achievement.name)
    private readonly achievementModel: Model<AchievementDocument>,
  ) {}

  async create(createDto: CreateAchievementDto) {
    const createdAchievement = new this.achievementModel(changeDto(createDto));

    return await createdAchievement.save();
  }

  count(query: ListAchievementQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.achievementModel.countDocuments(filter).exec();
  }

  list(query: ListAchievementQuery): Promise<AchievementDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.achievementModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<AchievementDocument> {
    return this.achievementModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateAchievementDto,
  ): Promise<AchievementDocument> {
    return this.achievementModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
  }

  delete(id: string) {
    return this.achievementModel.findByIdAndDelete(id).exec();
  }

  aggregate(
    query: ListAchievementQuery,
    body: AggregateAchievementDto,
  ): Promise<AchievementAggregateResult[]> {
    const { filter, offset, limit, sort } = buildMongooseQuery(
      changeDto(query),
    );
    const { group = [] } = body;
    const groupId = genAggGroupId(group);

    const pipeline = [
      { $match: filter },
      {
        $group: {
          _id: groupId,
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          ...unWindGroupId(groupId),
          _id: 0,
          count: 1,
        },
      },
      sort && {
        $sort: genSort(sort),
      },
      offset && {
        $skip: offset,
      },
      limit && {
        $limit: limit,
      },
    ].filter(Boolean);

    return this.achievementModel.aggregate(pipeline);
  }
}
