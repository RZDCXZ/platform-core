import {
  Injectable,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { BaseDeleteDto } from "@repo/shared-module/common/mongo/mongo.dto";
import { isMongoId } from "class-validator";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { UserService } from "src/user";

import {
  CreateDeviceGiftCardByGenDto,
  CreateDeviceGiftCardDto,
} from "./dto/create-device-gift-card.dto";
import { ListDeviceGiftCardQuery } from "./dto/list-device-gift-card.dto";
import { SuggestTagsDto } from "./dto/suggest-tags.dto";
import { UpdateDeviceGiftCardDto } from "./dto/update-device-gift-card.dto";
import { UpdateDgcByRedeemDto } from "./dto/update-dgc-by-redeem.dto";
import {
  DeviceGiftCard,
  DeviceGiftCardDocument,
} from "./entities/device-gift-card.entity";

const changeDto = (obj: CreateDeviceGiftCardDto | UpdateDeviceGiftCardDto) => {
  const { campaignId, ...rest } = obj;
  return {
    ...rest,
    ...(campaignId && { campaign: campaignId }),
  };
};

const changeListDto = (obj: ListDeviceGiftCardQuery) => {
  const { campaignId, virtualDeviceId, orderId, ...rest } = obj;
  return {
    ...rest,
    ...(campaignId && { campaign: campaignId }),
    ...(virtualDeviceId && { virtualDevice: virtualDeviceId }),
    ...(orderId && { orders: { $in: [orderId] } }),
  };
};

const changeUpdateDgcByRedeemDto = (obj: UpdateDgcByRedeemDto) => {
  const { virtualDeviceId, orderIds, subscriptionId, ...rest } = obj;
  return {
    ...rest,
    ...(virtualDeviceId && { virtualDevice: virtualDeviceId }),
    ...(orderIds && { orders: orderIds }),
    ...(subscriptionId && { subscription: subscriptionId }),
  };
};

@Injectable()
export class DeviceGiftCardService {
  constructor(
    @InjectModel(DeviceGiftCard.name)
    private readonly deviceGiftCardModel: Model<DeviceGiftCardDocument>,
    private readonly userService: UserService,
  ) { }

  create(createDto: CreateDeviceGiftCardDto, expireAt: Date) {
    const createdDeviceGiftCard = new this.deviceGiftCardModel({
      ...changeDto(createDto),
      expireAt,
    });
    return createdDeviceGiftCard.save();
  }

  createByGen(createDto: CreateDeviceGiftCardByGenDto) {
    const createdDeviceGiftCard = new this.deviceGiftCardModel(
      changeDto(createDto),
    );
    return createdDeviceGiftCard.save();
  }

  count(query: ListDeviceGiftCardQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeListDto(query));
    return this.deviceGiftCardModel.countDocuments(filter).exec();
  }

  list(query: ListDeviceGiftCardQuery): Promise<DeviceGiftCardDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeListDto(query));
    return this.deviceGiftCardModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<DeviceGiftCardDocument> {
    return this.deviceGiftCardModel.findById(id).exec();
  }

  getByCode(code: string): Promise<DeviceGiftCardDocument> {
    return this.deviceGiftCardModel.findOne({ code }).exec();
  }

  async getByIdOrCode(searchCriteria: string): Promise<DeviceGiftCardDocument> {
    if (isMongoId(searchCriteria)) {
      return this.get(searchCriteria);
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.deviceGiftCardModel.findOne(query).exec();
      }
    }
    return null;
  }

  update(
    id: string,
    updateDto: UpdateDeviceGiftCardDto,
  ): Promise<DeviceGiftCardDocument> {
    return this.deviceGiftCardModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
  }

  async updateByIdOrCode(
    searchCriteria: string,
    updateDto: UpdateDeviceGiftCardDto,
  ): Promise<DeviceGiftCardDocument> {
    if (isMongoId(searchCriteria)) {
      return this.deviceGiftCardModel
        .findByIdAndUpdate(searchCriteria, changeDto(updateDto), { new: true })
        .exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.deviceGiftCardModel
          .findOneAndUpdate(query, changeDto(updateDto), { new: true })
          .exec();
      }
    }
    return null;
  }

  async updateByRedeem(
    id: string,
    updateDgcByRedeem: UpdateDgcByRedeemDto,
  ): Promise<DeviceGiftCardDocument> {
    try {
      if (updateDgcByRedeem.uid) {
        const user = await this.userService.get(updateDgcByRedeem.uid);
        updateDgcByRedeem["userScope"] = user.scope;
      }
    } catch (error) {
      console.error(
        "Error retrieving user scope during device gift card update by redeem:",
        error,
      );
    }
    return this.deviceGiftCardModel
      .findByIdAndUpdate(id, changeUpdateDgcByRedeemDto(updateDgcByRedeem), {
        new: true,
      })
      .exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.deviceGiftCardModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async deleteByIdOrCode(
    searchCriteria: string,
    deleteDto: BaseDeleteDto,
  ) {
    if (isMongoId(searchCriteria)) {
      return this.deviceGiftCardModel
        .findByIdAndUpdate(searchCriteria, deleteDto)
        .exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.deviceGiftCardModel
          .findOneAndUpdate(query, deleteDto)
          .exec();
      }
    }
    return null;
  }

  async restoreByIdOrCode(searchCriteria: string) {
    const deviceGiftCard = await this.getByIdOrCode(searchCriteria);
    if (deviceGiftCard && (!deviceGiftCard.deleteBy || !deviceGiftCard.deleteAt)) {
      throw new PreconditionFailedException({
        code: errCodes.DEVICE_GIFT_CARD_CANNOT_RESTORE,
        message: `DeviceGiftCard ${searchCriteria} is not deleted and cannot be restored.`,
        details: [
          {
            field: "deviceGiftCardId",
            message: `DeviceGiftCard ${searchCriteria} is not in a deleted state.`,
          },
        ],
      });
    }
    const updateQuery = {
      $unset: {
        deleteBy: 1,
        deleteAt: 1,
      },
    };
    if (isMongoId(searchCriteria)) {
      return this.deviceGiftCardModel
        .findByIdAndUpdate(searchCriteria, updateQuery, { new: true })
        .exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.deviceGiftCardModel
          .findOneAndUpdate(query, updateQuery, { new: true })
          .exec();
      }
    }
    return null;
  }

  async countSuggestTags(_queryDto: SuggestTagsDto): Promise<number> {
    const result = await this.deviceGiftCardModel
      .aggregate([
        // 只查询有 tags 的记录
        { $match: { tags: { $exists: true, $ne: [] } } },
        // 展开 tags 数组
        { $unwind: "$tags" },
        // 按 tag 分组
        { $group: { _id: "$tags" } },
        // 统计总数
        { $count: "total" },
      ])
      .exec();

    return result.length > 0 ? result[0].total : 0;
  }

  async suggestTags(queryDto: SuggestTagsDto): Promise<string[]> {
    const result = await this.deviceGiftCardModel
      .aggregate([
        // 只查询有 tags 的记录
        { $match: { tags: { $exists: true, $ne: [] } } },
        // 展开 tags 数组
        { $unwind: "$tags" },
        // 按 tag 分组，获取最后使用时间
        {
          $group: {
            _id: "$tags",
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
