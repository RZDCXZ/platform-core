import {
  forwardRef,
  Inject,
  Injectable,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { BaseDeleteDto } from "@repo/shared-module/common/mongo/mongo.dto";
import { isMongoId } from "class-validator";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { GicGenRecordService } from "src/gic-gen-record";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { UserService } from "src/user";

import {
  CreateGiftCardByGenDto,
  CreateGiftCardDto,
} from "./dto/create-gift-card.dto";
import { ListGiftCardQuery } from "./dto/list-gift-card.dto";
import { SuggestGiftCardTagsDto } from "./dto/suggest-tags.dto";
import { UpdateGicByRedeemDto } from "./dto/update-gic-by-redeem.dto";
import { UpdateGiftCardDto } from "./dto/update-gift-card.dto";
import { GiftCard, GiftCardDocument } from "./entities/gift-card.entity";

const changeListDto = (obj: ListGiftCardQuery) => {
  const { orderId, ...rest } = obj;
  return {
    ...rest,
    ...(orderId && { orders: { $in: [orderId] } }),
  };
};

const changeUpdateGicByRedeemDto = (obj: UpdateGicByRedeemDto) => {
  const { orderIds, subscriptionId, ...rest } = obj;
  return {
    ...rest,
    ...(orderIds && { orders: orderIds }),
    ...(subscriptionId && { subscription: subscriptionId }),
  };
};

@Injectable()
export class GiftCardService {
  constructor(
    @InjectModel(GiftCard.name)
    private readonly giftCardModel: Model<GiftCardDocument>,
    private readonly userService: UserService,
    @Inject(forwardRef(() => GicGenRecordService))
    private readonly gicGenRecordService: GicGenRecordService,
  ) {}

  create(createDto: CreateGiftCardDto, expireAt: Date) {
    const created = new this.giftCardModel({
      ...createDto,
      expireAt,
    });
    return created.save();
  }

  createByGen(createDto: CreateGiftCardByGenDto) {
    const created = new this.giftCardModel(createDto);
    return created.save();
  }

  count(query: ListGiftCardQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeListDto(query));
    return this.giftCardModel.countDocuments(filter).exec();
  }

  list(query: ListGiftCardQuery): Promise<GiftCardDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeListDto(query));
    return this.giftCardModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async getByIdOrCode(searchCriteria: string): Promise<GiftCardDocument> {
    if (isMongoId(searchCriteria)) {
      return this.giftCardModel.findById(searchCriteria).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.giftCardModel.findOne(query).exec();
      }
    }
    return null;
  }

  async updateByIdOrCode(
    searchCriteria: string,
    updateDto: UpdateGiftCardDto,
  ): Promise<GiftCardDocument> {
    let updated: GiftCardDocument | null = null;

    if (isMongoId(searchCriteria)) {
      updated = await this.giftCardModel
        .findByIdAndUpdate(searchCriteria, updateDto, { new: true })
        .exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        updated = await this.giftCardModel
          .findOneAndUpdate(query, updateDto, { new: true })
          .exec();
      }
    }

    // 如果更新了 isActive 且有 genRecordId，同步更新禁用计数
    if (updateDto.isActive !== undefined && updated?.genRecordId) {
      await this.gicGenRecordService.syncInactiveCount(updated.genRecordId);
    }

    return updated;
  }

  async deleteByIdOrCode(searchCriteria: string, deleteDto: BaseDeleteDto) {
    if (isMongoId(searchCriteria)) {
      return this.giftCardModel
        .findByIdAndUpdate(searchCriteria, deleteDto, { new: true })
        .exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.giftCardModel
          .findOneAndUpdate(query, deleteDto, { new: true })
          .exec();
      }
    }
    return null;
  }

  async restore(searchCriteria: string): Promise<GiftCardDocument | null> {
    const giftCard = await this.getByIdOrCode(searchCriteria);
    if (giftCard && (!giftCard.deleteBy || !giftCard.deleteAt)) {
      throw new PreconditionFailedException({
        code: errCodes.GIFT_CARD_CANNOT_RESTORE,
        message: `Gift card ${searchCriteria} is not deleted and cannot be restored.`,
        details: [
          {
            field: "searchCriteria",
            message: `Gift card ${searchCriteria} is not deleted and cannot be restored.`,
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
      return this.giftCardModel
        .findByIdAndUpdate(searchCriteria, updateQuery, {
          new: true,
        })
        .exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.giftCardModel
          .findOneAndUpdate(query, updateQuery, {
            new: true,
          })
          .exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return null;
  }

  async countSuggestTags(_queryDto: SuggestGiftCardTagsDto): Promise<number> {
    const result = await this.giftCardModel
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

  async suggestTags(queryDto: SuggestGiftCardTagsDto): Promise<string[]> {
    const result = await this.giftCardModel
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

  async updateByRedeem(
    id: string,
    updateGicByRedeem: UpdateGicByRedeemDto,
  ): Promise<GiftCardDocument> {
    try {
      if (updateGicByRedeem.uid) {
        const user = await this.userService.get(updateGicByRedeem.uid);
        updateGicByRedeem["userScope"] = user.scope;
      }
    } catch (error) {
      console.error(
        "Error retrieving user scope during gift card update by redeem:",
        error,
      );
    }

    return this.giftCardModel
      .findByIdAndUpdate(id, changeUpdateGicByRedeemDto(updateGicByRedeem), {
        new: true,
      })
      .exec();
  }
}
