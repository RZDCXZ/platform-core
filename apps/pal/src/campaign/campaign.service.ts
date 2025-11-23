import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateCampaignDto } from "./dto/create-campaign.dto";
import { ListCampaignQuery } from "./dto/list-campaigns.dto";
import { SuggestGtmLabelsDto } from "./dto/suggest-gtm-labels.dto";
import { UpdateCampaignDto } from "./dto/update-campaign.dto";
import { Campaign, CampaignDocument } from "./entities/campaign.entity";

@Injectable()
export class CampaignService {
  constructor(
    @InjectModel(Campaign.name)
    private readonly campaignModel: Model<CampaignDocument>,
  ) {}

  async create(createDto: CreateCampaignDto) {
    const createdCampaign = new this.campaignModel({
      ...createDto,
      freePlan: {
        id: createDto.planId,
        quantity: createDto.quantity,
      },
    });

    return await createdCampaign.save();
  }

  count(query: ListCampaignQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.campaignModel.countDocuments(filter).exec();
  }

  list(query: ListCampaignQuery): Promise<CampaignDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.campaignModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<CampaignDocument> {
    return this.campaignModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdateCampaignDto): Promise<CampaignDocument> {
    const { quantity, planId, ...rest } = updateDto;

    return this.campaignModel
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
    return this.campaignModel.findByIdAndDelete(id).exec();
  }

  async countSuggestGtmLabels(_queryDto: SuggestGtmLabelsDto): Promise<number> {
    const result = await this.campaignModel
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

  async suggestGtmLabels(queryDto: SuggestGtmLabelsDto): Promise<string[]> {
    const result = await this.campaignModel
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
