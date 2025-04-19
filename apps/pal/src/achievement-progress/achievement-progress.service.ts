import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { UserService } from "src/user";
import { PalUser } from "src/user/entities/user.entity";

import { CreateAchievementProgressDto } from "./dto/create-achievement-progress.dto";
import { ListAchievementProgressQuery } from "./dto/list-achievement-progress.dto";
import { UpdateAchievementProgressDto } from "./dto/update-achievement-progress.dto";
import {
  AchievementProgress,
  AchievementProgressDocument,
  ProgressStatus,
} from "./entities/achievement-progress.entity";

const changeDto = (
  obj:
    | CreateAchievementProgressDto
    | UpdateAchievementProgressDto
    | ListAchievementProgressQuery,
) => {
  const { achievementTypeId, achievementId, virtualDeviceId, ...rest } = obj;

  return {
    ...rest,
    ...(achievementTypeId && { achievementType: achievementTypeId }),
    ...(achievementId && { achievement: achievementId }),
    ...(virtualDeviceId && { virtualDevice: virtualDeviceId }),
  };
};

@Injectable()
export class AchievementProgressService {
  constructor(
    @InjectModel(AchievementProgress.name)
    private readonly AchievementProgressModel: Model<AchievementProgressDocument>,
    private readonly userService: UserService,
  ) {}

  async create(createDto: CreateAchievementProgressDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.uid);
    } catch (error) {
      console.error(
        "Error retrieving user scope during achievement progress creation:",
        error,
      );
    }
    const createdAchievementProgress = new this.AchievementProgressModel({
      ...changeDto(createDto),
      userScope: user?.scope,
    });
    return await createdAchievementProgress.save();
  }

  count(query: ListAchievementProgressQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.AchievementProgressModel.countDocuments(filter).exec();
  }

  list(
    query: ListAchievementProgressQuery,
  ): Promise<AchievementProgressDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.AchievementProgressModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<AchievementProgressDocument> {
    return this.AchievementProgressModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateAchievementProgressDto,
  ): Promise<AchievementProgressDocument> {
    try {
      if (updateDto.uid) {
        const user = await this.userService.get(updateDto.uid);
        updateDto["userScope"] = user.scope;
      }
    } catch (error) {
      console.error(
        "Error retrieving user scope during achievement progress update:",
        error,
      );
    }
    return this.AchievementProgressModel.findByIdAndUpdate(
      id,
      changeDto(updateDto),
      {
        new: true,
      },
    ).exec();
  }

  delete(id: string) {
    return this.AchievementProgressModel.findByIdAndDelete(id).exec();
  }

  async seal(id: string) {
    const achievementProgress = await this.get(id);

    if (!achievementProgress) {
      return null;
    }

    // 已锁定，直接返回
    if (achievementProgress.status === ProgressStatus.SEALED) {
      return achievementProgress;
    }

    // 已完成，更新状态，finishedNo + 1
    if (achievementProgress.progress >= 100) {
      const finshed_count = await this.count({
        uid: achievementProgress.uid,
        status: ProgressStatus.FINISHED,
      });

      return await this.AchievementProgressModel.findByIdAndUpdate(
        id,
        {
          status: ProgressStatus.FINISHED,
          finishedNo: finshed_count + 1,
        },
        { new: true },
      ).exec();
    } else {
      // 未完成，直接锁定
      return await this.AchievementProgressModel.findByIdAndUpdate(
        id,
        {
          status: ProgressStatus.SEALED,
        },
        { new: true },
      ).exec();
    }
  }

  getMany(ids: string[]): Promise<AchievementProgressDocument[]> {
    return this.AchievementProgressModel.find({ _id: { $in: ids } }).exec();
  }
}
