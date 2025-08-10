import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateLicenseImportRecordDto } from "./dto/create-license-import-record.dto";
import { ListLicenseImportRecordQuery } from "./dto/list-license-import-record.dto";
import { UpdateLicenseImportRecordDto } from "./dto/update-license-import-record.dto";
import {
  LicenseImportRecord,
  LicenseImportRecordDocument,
} from "./entities/license-import-record.entity";

@Injectable()
export class LicenseImportRecordService {
  constructor(
    @InjectModel(LicenseImportRecord.name)
    private readonly LicenseImportRecordModel: Model<LicenseImportRecordDocument>,
  ) {}

  create(createDto: CreateLicenseImportRecordDto): Promise<LicenseImportRecordDocument> {
    const createdRecord = new this.LicenseImportRecordModel(createDto);
    return createdRecord.save();
  }

  count(query: ListLicenseImportRecordQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.LicenseImportRecordModel.countDocuments(filter).exec();
  }

  list(query: ListLicenseImportRecordQuery): Promise<LicenseImportRecordDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(query);
    return this.LicenseImportRecordModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<LicenseImportRecordDocument | null> {
    return this.LicenseImportRecordModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateLicenseImportRecordDto,
  ): Promise<LicenseImportRecordDocument | null> {
    return this.LicenseImportRecordModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
  }

  delete(id: string) {
    return this.LicenseImportRecordModel.findByIdAndDelete(id).exec();
  }

  /**
   * 更新导入状态
   */
  updateStatus(
    id: string,
    status: string,
    result?: string,
    log?: string,
  ): Promise<LicenseImportRecordDocument | null> {
    return this.LicenseImportRecordModel.findByIdAndUpdate(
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
