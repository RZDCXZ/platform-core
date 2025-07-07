import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import Debug from "debug";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import {
  Device,
  DeviceDocument,
  DeviceStatus,
} from "src/device/entities/device.entity";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import {
  MIITLicense,
  MIITLicenseDocument,
} from "src/miit-license/entities/miit-license.entity";

import { CreateDeviceGenRecordDto } from "./dto/create-device-gen-record.dto";
import { ListDeviceGenRecordQuery } from "./dto/list-device-gen-record.dto";
import { UpdateDeviceGenRecordDto } from "./dto/update-device-gen-record.dto";
import { ProvisionDeviceResult } from "./dto/update-device-provision.dto";
import {
  DeviceGenRecord,
  DeviceGenRecordDocument,
} from "./entities/device-gen-record.entity";

const debug = Debug("pms:device-gen-record:service");

const changeDto = (
  dto:
    | CreateDeviceGenRecordDto
    | UpdateDeviceGenRecordDto
    | ListDeviceGenRecordQuery,
) => {
  const { seriesId, sellerId, mfrId, ...rest } = dto;
  return {
    ...rest,
    ...(seriesId && { series: seriesId }),
    ...(sellerId && { seller: sellerId }),
    ...(mfrId && { mfr: mfrId }),
  };
};

@Injectable()
export class DeviceGenRecordService {
  constructor(
    @InjectModel(DeviceGenRecord.name)
    private readonly deviceGenRecordModel: Model<DeviceGenRecordDocument>,
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
    @InjectModel(MIITLicense.name)
    private readonly miitLicenseModel: Model<MIITLicenseDocument>,
  ) {}

  async create(
    createDto: CreateDeviceGenRecordDto,
  ): Promise<DeviceGenRecordDocument> {
    debug("createDto: %O", createDto);

    const createdDeviceGenRecord = new this.deviceGenRecordModel({
      ...changeDto(createDto),
      genAt: new Date(),
    });

    return await createdDeviceGenRecord.save();
  }

  count(query: ListDeviceGenRecordQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.deviceGenRecordModel.countDocuments(filter).exec();
  }

  list(query: ListDeviceGenRecordQuery): Promise<DeviceGenRecordDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.deviceGenRecordModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<DeviceGenRecordDocument> {
    return this.deviceGenRecordModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateDeviceGenRecordDto,
  ): Promise<DeviceGenRecordDocument> {
    return this.deviceGenRecordModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
  }

  delete(id: string) {
    return this.deviceGenRecordModel.findByIdAndDelete(id).exec();
  }

  /**
   * Provision device with IMEI numbers and MIIT licenses
   */
  async updateDeviceProvision(
    genRecordId: string,
    imeiNumbers: string[],
  ): Promise<ProvisionDeviceResult | null> {
    // 1. 先查询MIIT licenses（避免无效操作）
    const flatLicenses = await this.miitLicenseModel
      .find({ imei: { $in: imeiNumbers } })
      .exec();

    if (flatLicenses.length !== imeiNumbers.length) {
      throw new NotFoundException({
        code: errCodes.MIIT_LICENSE_NOT_FOUND,
        message:
          "One or more MIIT licenses not found for the provided IMEI numbers",
        details: [
          {
            message: "MIIT licenses not found",
            field: "imei",
          },
        ],
      });
    }

    // 2. 直接尝试更新设备（原子操作）
    // 只更新满足条件的设备：genRecordId匹配 && 状态为UNSPECIFIED
    const device = await this.deviceModel
      .findOneAndUpdate(
        {
          genRecordId,
          status: DeviceStatus.UNSPECIFIED,
        },
        {
          status: DeviceStatus.WAITING,
          statusUpdateAt: new Date(),
          imei: imeiNumbers,
        },
        { new: true },
      )
      .exec();

    if (!device) {
      // 设备不存在、已经有IMEI或状态不正确，返回null让controller处理404
      return null;
    }

    // 3. 返回结果
    const miitLicenses = flatLicenses.map((license) => license.licenseNumber);

    return {
      sn: device.sn,
      eid: device.eid,
      miitLicenses,
    };
  }
}
