import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import Debug from "debug";
import { isObjectIdOrHexString, Model } from "mongoose";

import {
  buildMongooseQuery,
  genAggGroupId,
  genSort,
  unWindGroupId,
} from "src/lib/mongoose-helper";
import { StockTxnOutboundType } from "src/stock-txn";

import { AggregateDeviceDto } from "./dto/aggregate-device.dto";
import { CreateDeviceDto } from "./dto/create-device.dto";
import { ListDeviceQuery } from "./dto/list-device.dto";
import { OutboundData, InBoundData } from "./dto/sync-erp.dto";
import { UpdateActivationStatusDto } from "./dto/update-activation-status.dto";
import { DeviceProvistionResult } from "./dto/update-device-provision.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";
import { UpdateLastSeenDto } from "./dto/update-last-seen.dto";
import { UpdateSalesOrderNoDto } from "./dto/update-sales-order-no.dto";
import { UpdateStatusDto } from "./dto/update-status.dto";
import { DeviceAggregateResult } from "./entities/device.aggregate.entity";
import {
  Device,
  DeviceAbnormalState,
  DeviceDocument,
  DeviceStatus,
  DeviceStockStatus,
} from "./entities/device.entity";

const debug = Debug("pms:device:service");

const changeDto = (dto: CreateDeviceDto | ListDeviceQuery) => {
  const { seriesId, sellerId, mfrId, ...rest } = dto;
  return {
    ...rest,
    ...(seriesId && { series: seriesId }),
    ...(sellerId && { seller: sellerId }),
    ...(mfrId && { mfr: mfrId }),
  };
};

const changeUpdateDto = (dto: UpdateDeviceDto) => {
  const { sellerId, mfrId, ...rest } = dto;
  return {
    ...rest,
    ...(sellerId && { seller: sellerId }),
    ...(mfrId && { mfr: mfrId }),
  };
};

@Injectable()
export class DeviceService {
  constructor(
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
  ) {}

  async create(createDto: CreateDeviceDto): Promise<DeviceDocument> {
    const createdDevice = new this.deviceModel({
      ...changeDto(createDto),
      status: DeviceStatus.UNSPECIFIED,
    });
    return createdDevice.save();
  }

  count(query: ListDeviceQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.deviceModel.countDocuments(filter).exec();
  }

  async list(query: ListDeviceQuery): Promise<DeviceDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.deviceModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(deviceIdOrSN: string): Promise<DeviceDocument> {
    if (isObjectIdOrHexString(deviceIdOrSN)) {
      return this.deviceModel.findById(deviceIdOrSN).exec();
    }
    return this.deviceModel.findOne({ sn: deviceIdOrSN }).exec();
  }

  getByEid(eid: string): Promise<DeviceDocument> {
    return this.deviceModel.findOne({ eid }).exec();
  }

  update(
    deviceIdOrSN: string,
    updateDto: UpdateDeviceDto,
  ): Promise<DeviceDocument> {
    if (isObjectIdOrHexString(deviceIdOrSN)) {
      return this.deviceModel
        .findByIdAndUpdate(deviceIdOrSN, changeUpdateDto(updateDto), {
          new: true,
        })
        .exec();
    }
    return this.deviceModel
      .findOneAndUpdate({ sn: deviceIdOrSN }, changeUpdateDto(updateDto), {
        new: true,
      })
      .exec();
  }

  upsert(device: CreateDeviceDto) {
    return this.deviceModel
      .findOneAndUpdate({ eid: device.eid }, changeDto(device), {
        upsert: true,
        new: true,
      })
      .exec();
  }

  delete(deviceIdOrSN: string) {
    if (isObjectIdOrHexString(deviceIdOrSN)) {
      return this.deviceModel.findByIdAndDelete(deviceIdOrSN).exec();
    }
    return this.deviceModel.findOneAndDelete({ sn: deviceIdOrSN }).exec();
  }

  async aggregate(
    query: ListDeviceQuery,
    body: AggregateDeviceDto,
  ): Promise<DeviceAggregateResult[]> {
    const { filter, offset, limit, sort } = buildMongooseQuery(
      changeDto(query),
    );
    const { group = [] } = body;
    const groupId = genAggGroupId(group);

    const pipeline = [
      { $match: filter },
      {
        $group: {
          _id: groupId,
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          ...unWindGroupId(groupId),
          _id: 0,
          count: 1,
        },
      },
      sort && {
        $sort: genSort(sort),
      },
      offset && {
        $skip: offset,
      },
      limit && {
        $limit: limit,
      },
    ].filter(Boolean);

    debug("aggregate device pipeline: %o", pipeline);
    return this.deviceModel.aggregate(pipeline);
  }

  /**
   * 入库
   * @param keyValue 设备ID或者SN
   * @param key 更新的条件
   * @param stockTxnId 出入库记录ID
   * @returns DeviceDocument
   */
  async inbound({
    keyValue,
    stockTxnId,
    key = "id",
    notes,
  }: {
    key: "id" | "sn";
    keyValue: string;
    stockTxnId: string;
    notes?: string;
  }): Promise<DeviceDocument> {
    return this.deviceModel
      .findOneAndUpdate(
        key === "id" ? { _id: keyValue } : { sn: keyValue },
        this.buildAbStatesUpdatePipeline({
          "stockState.status": DeviceStockStatus.IN_STOCK,
          "stockState.lastStockTxn": stockTxnId,
          "stockState.notes": notes,
          "stockState.updateAt": new Date(),
        }),
        { new: true },
      )
      .exec();
  }

  /**
   * 出库
   * @param keyValue 设备ID或者SN
   * @param key 更新的条件
   * @param stockTxnId 出入库记录ID
   * @param outboundType 出库类型
   * @param resellerId 经销商ID
   * @returns
   */
  outbound({
    keyValue,
    stockTxnId,
    outboundType,
    resellerId,
    key = "id",
    notes,
  }: {
    key: "id" | "sn";
    keyValue: string;
    stockTxnId: string;
    outboundType: StockTxnOutboundType;
    resellerId?: string;
    notes?: string;
  }): Promise<DeviceDocument> {
    return this.deviceModel
      .findOneAndUpdate(
        key === "id" ? { _id: keyValue } : { sn: keyValue },
        this.buildAbStatesUpdatePipeline({
          "stockState.status": DeviceStockStatus.STOCK_OUT,
          "stockState.outboundType": outboundType,
          "stockState.reseller": resellerId ? resellerId : null,
          "stockState.lastStockTxn": stockTxnId,
          "stockState.notes": notes,
          "stockState.updateAt": new Date(),
        }),
        { new: true },
      )
      .exec();
  }

  updateActivationStatus(
    deviceIdOrSN: string,
    updateDto: UpdateActivationStatusDto,
  ): Promise<DeviceDocument> {
    if (isObjectIdOrHexString(deviceIdOrSN)) {
      return this.deviceModel
        .findByIdAndUpdate(
          deviceIdOrSN,
          this.buildAbStatesUpdatePipeline(updateDto),
          { new: true },
        )
        .exec();
    }
    return this.deviceModel
      .findOneAndUpdate(
        { sn: deviceIdOrSN },
        this.buildAbStatesUpdatePipeline(updateDto),
        {
          new: true,
        },
      )
      .exec();
  }

  async updateLastSeen(
    deviceIdOrSN: string,
    updateDto: UpdateLastSeenDto,
  ): Promise<DeviceDocument> {
    if (isObjectIdOrHexString(deviceIdOrSN)) {
      await this.deviceModel
        .findByIdAndUpdate(
          deviceIdOrSN,
          this.buildAbStatesUpdatePipeline(updateDto),
          { new: true },
        )
        .exec();
      return await this.calcAbnormalStates(deviceIdOrSN);
    }
    return this.deviceModel
      .findOneAndUpdate(
        { sn: deviceIdOrSN },
        this.buildAbStatesUpdatePipeline(updateDto),
        {
          new: true,
        },
      )
      .exec();
  }

  updateStatus(
    deviceIdOrSN: string,
    updateDto: UpdateStatusDto,
  ): Promise<DeviceDocument> {
    const now = new Date();
    const dto =
      updateDto.status === DeviceStatus.DESTROYED
        ? {
            ...updateDto,
            statusUpdateAt: now,
            destroyAt: now,
          }
        : {
            ...updateDto,
            statusUpdateAt: now,
          };
    if (isObjectIdOrHexString(deviceIdOrSN)) {
      return this.deviceModel
        .findByIdAndUpdate(
          deviceIdOrSN,
          this.buildAbStatesUpdatePipeline(dto),
          { new: true },
        )
        .exec();
    }
    return this.deviceModel
      .findOneAndUpdate(
        { sn: deviceIdOrSN },
        this.buildAbStatesUpdatePipeline(dto),
        { new: true },
      )
      .exec();
  }

  updateSalesOrderNo(
    deviceIdOrSN: string,
    updateDto: UpdateSalesOrderNoDto,
  ): Promise<DeviceDocument> {
    if (isObjectIdOrHexString(deviceIdOrSN)) {
      return this.deviceModel
        .findByIdAndUpdate(deviceIdOrSN, updateDto, { new: true })
        .exec();
    }
    return this.deviceModel
      .findOneAndUpdate({ sn: deviceIdOrSN }, updateDto, { new: true })
      .exec();
  }

  calcAbnormalStates(deviceIdOrSN: string): Promise<DeviceDocument> {
    if (isObjectIdOrHexString(deviceIdOrSN)) {
      return this.deviceModel
        .findByIdAndUpdate(deviceIdOrSN, this.buildAbStatesUpdatePipeline(), {
          new: true,
        })
        .exec();
    } else {
      return this.deviceModel
        .findOneAndUpdate(
          { sn: deviceIdOrSN },
          this.buildAbStatesUpdatePipeline(),
          { new: true },
        )
        .exec();
    }
  }

  private buildAbStatesUpdatePipeline(updateDto?: any): any[] {
    const {
      status: statusFromDto,
      "stockState.status": stockStatusFromDto,
      lastSeenAt: lastSeenAtFromDto,
      destroyAt: destroyAtFromDto,
      activateAt: activateAtFromDto,
    } = updateDto || {};

    return [
      {
        $set: {
          ...updateDto,
          abnormalStates: {
            $reduce: {
              input: [
                {
                  case: {
                    $and: [
                      {
                        $eq: [
                          statusFromDto || { $ifNull: ["$status", null] },
                          DeviceStatus.RETURNED,
                        ],
                      },
                      {
                        $eq: [
                          stockStatusFromDto || {
                            $ifNull: ["$stockState.status", null],
                          },
                          DeviceStockStatus.STOCK_OUT,
                        ],
                      },
                    ],
                  },
                  state: DeviceAbnormalState.REFUNDED_NO_RECEIVED,
                },
                {
                  case: {
                    $and: [
                      {
                        $eq: [
                          statusFromDto || { $ifNull: ["$status", null] },
                          DeviceStatus.DESTROYED,
                        ],
                      },
                      {
                        $eq: [
                          stockStatusFromDto || {
                            $ifNull: ["$stockState.status", null],
                          },
                          DeviceStockStatus.STOCK_OUT,
                        ],
                      },
                    ],
                  },
                  state: DeviceAbnormalState.REFUND_ONLY,
                },
                {
                  case: {
                    $and: [
                      {
                        $or: [
                          // status 为 WAITING 或 UNSPECIFIED
                          {
                            $eq: [
                              statusFromDto || { $ifNull: ["$status", null] },
                              DeviceStatus.WAITING,
                            ],
                          },
                          {
                            $eq: [
                              statusFromDto || { $ifNull: ["$status", null] },
                              DeviceStatus.UNSPECIFIED,
                            ],
                          },
                        ],
                      },
                      {
                        $eq: [
                          stockStatusFromDto || {
                            $ifNull: ["$stockState.status", null],
                          },
                          DeviceStockStatus.STOCK_OUT,
                        ],
                      },
                    ],
                  },
                  state: DeviceAbnormalState.ABNORMAL_SHIPPING,
                },
                {
                  case: {
                    $and: [
                      {
                        $eq: [
                          statusFromDto || { $ifNull: ["$status", null] },
                          DeviceStatus.SHIPPED,
                        ],
                      },
                      {
                        $eq: [
                          stockStatusFromDto || {
                            $ifNull: ["$stockState.status", null],
                          },
                          DeviceStockStatus.IN_STOCK,
                        ],
                      },
                    ],
                  },
                  state: DeviceAbnormalState.PENDING_SHIPMENT,
                },
                {
                  case: {
                    $and: [
                      {
                        $gt: [
                          lastSeenAtFromDto || {
                            $ifNull: ["$lastSeenAt", new Date(0)],
                          },
                          destroyAtFromDto || {
                            $ifNull: ["$destroyAt", new Date(0)],
                          },
                        ],
                      },
                      {
                        $ne: [
                          destroyAtFromDto || { $ifNull: ["$destroyAt", null] },
                          null,
                        ],
                      },
                    ],
                  },
                  state: DeviceAbnormalState.IN_USE_AFTER_DESTRUCTION,
                },
                {
                  case: {
                    $and: [
                      {
                        $ne: [
                          activateAtFromDto || {
                            $ifNull: ["$activateAt", null],
                          },
                          null,
                        ],
                      },
                      {
                        $eq: [
                          statusFromDto || { $ifNull: ["$status", null] },
                          DeviceStatus.WAITING,
                        ],
                      },
                    ],
                  },
                  state: DeviceAbnormalState.ACTIVED_BEFORE_SHIPPING,
                },
                {
                  case: {
                    $and: [
                      {
                        $ne: [
                          destroyAtFromDto || { $ifNull: ["$destroyAt", null] },
                          null,
                        ],
                      },
                      { $ne: ["$destroyAt", null] },
                      {
                        $gt: [
                          activateAtFromDto || {
                            $ifNull: ["$activateAt", new Date(0)],
                          },
                          destroyAtFromDto || {
                            $ifNull: ["$destroyAt", new Date(0)],
                          },
                        ],
                      },
                    ],
                  },
                  state: DeviceAbnormalState.ACTIVED_AFTER_DESTRUCTION,
                },
              ],
              initialValue: [],
              in: {
                $cond: {
                  if: "$$this.case",
                  then: { $concatArrays: ["$$value", ["$$this.state"]] },
                  else: "$$value",
                },
              },
            },
          },
        },
      },
      {
        $set: {
          abnormalStates: {
            $cond: {
              if: { $eq: [{ $size: "$abnormalStates" }, 0] },
              then: [DeviceAbnormalState.NO_ABNORMAL],
              else: "$abnormalStates",
            },
          },
        },
      },
    ];
  }

  async bulkCreate(batch: (OutboundData | InBoundData)[]) {
    const ops = [];
    for (const data of batch) {
      // 出库
      if ("outboundType" in data) {
        ops.push({
          updateOne: {
            filter: {
              sn: data.sn,
            },
            update: {
              status: data.status,
              "stockState.status": data.stockStateStatus,
              "stockState.outboundType": data.outboundType,
              "stockState.reseller": data.reseller,
              salesOrderNo: data.salesOrderNo,
            },
          },
        });
      } else {
        ops.push({
          updateOne: {
            filter: {
              sn: data.sn,
            },
            update: {
              status: data.status,
              "stockState.status": data.stockStateStatus,
            },
          },
        });
      }
    }

    const result = await this.deviceModel.bulkWrite(ops, { ordered: false });
    return {
      modifiedCount: result.modifiedCount,
    };
  }

  async updateDeviceProvistion(
    genRecordId: string,
  ): Promise<DeviceProvistionResult> {
    const device = await this.deviceModel
      .findOneAndUpdate(
        {
          genRecordId,
          status: DeviceStatus.UNSPECIFIED,
        },
        {
          status: DeviceStatus.WAITING,
          statusUpdateAt: new Date(),
        },
        { new: true },
      )
      .exec();

    if (!device) {
      return null;
    }

    return {
      sn: device.sn,
      eid: device.eid,
    };
  }
}
