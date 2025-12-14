import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateGeneralCampaignDto } from "./dto/create-general-campaign.dto";
import { ListGeneralCampaignQuery } from "./dto/list-general-campaigns.dto";
import { SuggestGeneralCampaignGtmLabelsDto } from "./dto/suggest-gtm-labels.dto";
import { UpdateGeneralCampaignDto } from "./dto/update-general-campaign.dto";
import {
  GeneralCampaign,
  GeneralCampaignDocument,
} from "./entities/general-campaign.entity";

@Injectable()
export class GeneralCampaignService {
  constructor(
    @InjectModel(GeneralCampaign.name)
    private readonly generalCampaignModel: Model<GeneralCampaignDocument>,
  ) {}

  async create(createDto: CreateGeneralCampaignDto) {
    const createdCampaign = new this.generalCampaignModel({
      ...createDto,
      freePlan: {
        id: createDto.planId,
        quantity: createDto.quantity,
      },
    });

    return await createdCampaign.save();
  }

  count(query: ListGeneralCampaignQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.generalCampaignModel.countDocuments(filter).exec();
  }

  list(query: ListGeneralCampaignQuery): Promise<GeneralCampaignDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.generalCampaignModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<GeneralCampaignDocument> {
    return this.generalCampaignModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateGeneralCampaignDto,
  ): Promise<GeneralCampaignDocument> {
    const { quantity, planId, ...rest } = updateDto;

    return this.generalCampaignModel
      .findByIdAndUpdate(
        { _id: id },
        {
          $set: {
            ...rest,
            "freePlan.quantity": quantity,
            "freePlan.id": planId,
          },
        },
        {
          new: true,
        },
      )
      .exec();
  }

  delete(id: string) {
    return this.generalCampaignModel.findByIdAndDelete(id).exec();
  }

  async countSuggestGtmLabels(
    _queryDto: SuggestGeneralCampaignGtmLabelsDto,
  ): Promise<number> {
    const result = await this.generalCampaignModel
      .aggregate([
        // 展开 gtmLabels 数组
        { $unwind: "$gtmLabels" },
        // 按 label 分组
        { $group: { _id: "$gtmLabels" } },
        // 统计总数
        { $count: "total" },
      ])
      .exec();

    return result.length > 0 ? result[0].total : 0;
  }

  async suggestGtmLabels(
    queryDto: SuggestGeneralCampaignGtmLabelsDto,
  ): Promise<string[]> {
    const result = await this.generalCampaignModel
      .aggregate([
        // 展开 gtmLabels 数组
        { $unwind: "$gtmLabels" },
        // 按 label 分组，获取最后使用时间
        {
          $group: {
            _id: "$gtmLabels",
            lastUsedAt: { $max: "$createAt" },
          },
        },
        // 按最后使用时间倒序排列
        { $sort: { lastUsedAt: -1 } },
        // 条件性添加分页阶段
        ...(queryDto._offset ? [{ $skip: queryDto._offset }] : []),
        ...(queryDto._limit ? [{ $limit: queryDto._limit }] : []),
      ])
      .exec();

    return result.map((item) => item._id);
  }
}
