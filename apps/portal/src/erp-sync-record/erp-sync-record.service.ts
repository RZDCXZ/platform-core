import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateERPSyncRecordDto } from "./dto/create-erp-sync-record.dto";
import { ListERPSyncRecordQuery } from "./dto/list-erp-sync-record.dto";
import { UpdateERPSyncRecordDto } from "./dto/update-erp-sync-record.dto";
import {
  ERPSyncRecord,
  ERPSyncRecordDocument,
} from "./entities/erp-sync-record.entity";

@Injectable()
export class ERPSyncRecordService {
  constructor(
    @InjectModel(ERPSyncRecord.name)
    private readonly ERPSyncRecordModel: Model<ERPSyncRecordDocument>,
  ) {}

  create(createDto: CreateERPSyncRecordDto): Promise<ERPSyncRecordDocument> {
    const { partnerId, ...rest } = createDto;
    const createdRecord = new this.ERPSyncRecordModel({
      ...rest,
      partner: partnerId,
    });
    return createdRecord.save();
  }

  count(query: ListERPSyncRecordQuery): Promise<number> {
    const { partnerId, ...rest } = query;
    const { filter } = buildMongooseQuery({
      ...rest,
      partner: partnerId,
    });
    return this.ERPSyncRecordModel.countDocuments(filter).exec();
  }

  list(query: ListERPSyncRecordQuery): Promise<ERPSyncRecordDocument[]> {
    const { partnerId, ...rest } = query;
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery({
      ...rest,
      partner: partnerId,
    });
    return this.ERPSyncRecordModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<ERPSyncRecordDocument | null> {
    return this.ERPSyncRecordModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateERPSyncRecordDto,
  ): Promise<ERPSyncRecordDocument | null> {
    const { partnerId, ...rest } = updateDto;
    const updateData = partnerId
      ? {
          ...rest,
          partner: partnerId,
        }
      : rest;

    return this.ERPSyncRecordModel.findByIdAndUpdate(id, updateData, {
      new: true,
    }).exec();
  }

  delete(id: string) {
    return this.ERPSyncRecordModel.findByIdAndDelete(id).exec();
  }

  /**
   * 更新同步状态
   */
  updateStatus(
    id: string,
    status: string,
    result?: string,
    log?: string,
  ): Promise<ERPSyncRecordDocument | null> {
    return this.ERPSyncRecordModel.findByIdAndUpdate(
      id,
      {
        status,
        result,
        log,
      },
      { new: true },
    ).exec();
  }
}
