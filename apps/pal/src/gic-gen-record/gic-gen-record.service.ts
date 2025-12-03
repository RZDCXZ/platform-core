import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { GiftCard, GiftCardDocument } from "src/gift-card";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateGicGenRecordDto } from "./dto/create-gic-gen-record.dto";
import { ListGicGenRecordQuery } from "./dto/list-gic-gen-record.dto";
import { UpdateGicGenRecordDto } from "./dto/update-gic-gen-record.dto";
import { UpdateGicStatusDto } from "./dto/update-gic-status.dto";
import {
  GicGenRecord,
  GicGenRecordDocument,
} from "./entities/gic-gen-record.entity";

@Injectable()
export class GicGenRecordService {
  constructor(
    @InjectModel(GicGenRecord.name)
    private readonly gicGenRecordModel: Model<GicGenRecordDocument>,
    @InjectModel(GiftCard.name)
    private readonly giftCardModel: Model<GiftCardDocument>,
  ) {}

  async create(
    createDto: CreateGicGenRecordDto,
  ): Promise<GicGenRecordDocument> {
    const created = new this.gicGenRecordModel(createDto);

    return await created.save();
  }

  count(query: ListGicGenRecordQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.gicGenRecordModel.countDocuments(filter).exec();
  }

  list(query: ListGicGenRecordQuery): Promise<GicGenRecordDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.gicGenRecordModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<GicGenRecordDocument> {
    return this.gicGenRecordModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateGicGenRecordDto,
  ): Promise<GicGenRecordDocument> {
    return this.gicGenRecordModel
      .findByIdAndUpdate(id, updateDto, {
        new: true,
      })
      .exec();
  }

  delete(id: string) {
    return this.gicGenRecordModel.findByIdAndDelete(id).exec();
  }

  async updateGicStatus(id: string, dto: UpdateGicStatusDto) {
    await this.giftCardModel.updateMany({ genRecordId: id }, { $set: dto });
    await this.syncInactiveCount(id);
  }

  /**
   * 同步更新禁用数量
   */
  async syncInactiveCount(genRecordId: string) {
    const inactiveCount = await this.giftCardModel.countDocuments({
      genRecordId,
      isActive: false,
    });
    await this.gicGenRecordModel.findByIdAndUpdate(genRecordId, {
      inactiveCount,
    });
  }
}
