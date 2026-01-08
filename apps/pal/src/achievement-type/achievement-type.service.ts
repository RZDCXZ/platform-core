import { ConflictException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { ListAchievementTypeQuery } from "@repo/shared-module/achievement-type/dto/list-achievement-type.dto";
import { Model } from "mongoose";

import {
  Achievement,
  AchievementDocument,
} from "src/achievement/entities/achievement.entity";
import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateAchievementTypeDto } from "./dto/create-achievement-type.dto";
import { UpdateAchievementTypeDto } from "./dto/update-achievement-type.dto";
import {
  AchievementType,
  AchievementTypeDocument,
} from "./entities/achievement-type.entity";

@Injectable()
export class AchievementTypeService {
  constructor(
    @InjectModel(AchievementType.name)
    private readonly achievementTypeModel: Model<AchievementTypeDocument>,

    @InjectModel(Achievement.name)
    private readonly achievementModel: Model<AchievementDocument>,
  ) {}

  async create(createDto: CreateAchievementTypeDto) {
    const createdAchievementType = new this.achievementTypeModel(createDto);

    return await createdAchievementType.save();
  }

  count(query: ListAchievementTypeQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.achievementTypeModel.countDocuments(filter).exec();
  }

  list(query: ListAchievementTypeQuery): Promise<AchievementTypeDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.achievementTypeModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<AchievementTypeDocument> {
    return this.achievementTypeModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateAchievementTypeDto,
  ): Promise<AchievementTypeDocument> {
    return this.achievementTypeModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.achievementTypeModel.findByIdAndDelete(id).exec();
  }

  async safeDelete(id: string) {
    const achievement = await this.achievementModel
      .findOne({
        achievementType: id,
      })
      .exec();

    if (achievement) {
      throw new ConflictException({
        code: errCodes.ACHIEVEMENT_TYPE_IN_USE,
        message: "Cannot delete: AchievementType is in use by achievements.",
      });
    }

    return this.delete(id);
  }
}
