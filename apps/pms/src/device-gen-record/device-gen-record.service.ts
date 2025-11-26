import {
  listResourcePolicy,
  ResourcePolicyListResult,
} from "@haivivi/portal-sdk-ts-fetch";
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
import { DeviceMfr } from "src/device-mfr";
import { DeviceSeller, LicenseType } from "src/device-seller";
import { DeviceSeries } from "src/device-series";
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
    @InjectModel(DeviceSeries.name)
    private readonly seriesModel: Model<DeviceSeries>,
    @InjectModel(DeviceMfr.name)
    private readonly mfrModel: Model<DeviceMfr>,
    @InjectModel(DeviceSeller.name)
    private readonly sellerModel: Model<DeviceSeller>,
  ) {}

  async checkParams(
    createDto: CreateDeviceGenRecordDto,
  ): Promise<[DeviceSeries, DeviceMfr, DeviceSeller]> {
    //验证 系列、制造商和销售渠道是否存在
    const { seriesId, mfrId, sellerId } = createDto;
    const [series, mfr, seller] = await Promise.all([
      this.seriesModel.findById(seriesId).exec(),
      this.mfrModel.findById(mfrId).exec(),
      this.sellerModel.findById(sellerId).exec(),
    ]);
    if (!series) {
      throw new NotFoundException({
        code: errCodes.DEVICE_SERIES_NOT_FOUND,
        message: `DeviceSeries ${seriesId} not found.`,
        details: [
          {
            field: "seriesId",
            message: `DeviceSeries ${seriesId} not found.`,
          },
        ],
      });
    }
    if (!mfr) {
      throw new NotFoundException({
        code: errCodes.DEVICE_MANUFACTURE_NOT_FOUND,
        message: `DeviceMfr ${mfrId} not found.`,
        details: [
          {
            field: "mfrId",
            message: `DeviceMfr ${mfrId} not found.`,
          },
        ],
      });
    }
    if (!seller) {
      throw new NotFoundException({
        code: errCodes.DEVICE_SELLER_NOT_FOUND,
        message: `DeviceSeller ${sellerId} not found.`,
        details: [
          {
            field: "sellerId",
            message: `DeviceSeller ${sellerId} not found.`,
          },
        ],
      });
    }
    //验证产品、系列、制造商和销售渠道是否在同一个partner下
    const res = await listResourcePolicy({
      query: {
        scopes: ["PARTNER"],
        resources: [
          `DEVICE_SERIES:${seriesId}`,
          `DEVICE_MFR:${mfrId}`,
          `DEVICE_SELLER:${sellerId}`,
        ],
        _limit: 1000, // 确保获取所有匹配的资源策略
      },
    });
    const resourcePolicies = res.data;

    // 分组：scope -> ResourcePolicyListResult[]
    const grouped = resourcePolicies.reduce<
      Record<string, ResourcePolicyListResult[]>
    >((acc, rp) => {
      const key = rp.scope;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(rp);
      return acc;
    }, {});
    const isSamePartner = Object.values(grouped).some((list) => {
      const resourceSet = new Set(list.map((item) => item.resource));
      return [seriesId, mfrId, sellerId].every((r) => resourceSet.has(r));
    });

    if (!isSamePartner) {
      throw new NotFoundException({
        code: errCodes.PARTNER_MISMATCH,
        message:
          "Device series, manufacturer and seller are not in the same partner.",
      });
    }
    return [series, mfr, seller];
  }

  async create(
    createDto: CreateDeviceGenRecordDto,
  ): Promise<DeviceGenRecordDocument> {
    debug("createDto: %O", createDto);
    await this.checkParams(createDto);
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
  async provisionDevice(
    genRecordId: string,
    imeiNumbers: string[],
  ): Promise<ProvisionDeviceResult | null> {
    //根据genRecordId查询
    const genRecord = await this.deviceGenRecordModel
      .findById(genRecordId)
      .exec();
    if (!genRecord) {
      //生成记录不存在
      return null;
    }
    //取得销售渠道的许可证类型
    const licenseTypes = genRecord.seller.licenseType;
    let remainingImeis = [...imeiNumbers];
    const flatLicenses: any[] = [];
    for (const type of licenseTypes) {
      if (type === LicenseType.MIIT) {
        // 查询MIIT许可证
        const foundImei = await this.miitLicenseModel
          .find({ imei: { $in: remainingImeis } })
          .exec();
        flatLicenses.push(...foundImei);
        remainingImeis = remainingImeis.filter(
          (imei) => !foundImei.some((l) => l.imei === imei),
        );
      }
      // 其他类型的许可证可以在这里添加处理逻辑
      // 如果都查到就结束
      if (remainingImeis.length === 0) break;
    }
    if (remainingImeis.length > 0) {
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
