import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";
import { StockTxnOutboundType } from "src/stock-txn";

import { CreateDeviceDto } from "./create-device.dto";
import {
  DeviceAbnormalState,
  DeviceDoc,
  DeviceStatus,
  DeviceStockStatus,
} from "../entities/device.entity";

const sortParams = getSortParams(DeviceDoc);
export class ListDeviceQuery extends IntersectionType(
  PartialType(
    PickType(DeviceDoc, ["activateCity", "guaranteeDays", "imei"] as const),
  ),
  PartialType(PickType(CreateDeviceDto, ["name", "genRecordId"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  "id"?: string[];

  /**
   * 设备 eid
   */
  @IsOptional()
  @IsString({ each: true })
  "eid"?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  /**
   * 用户 id
   */
  @IsOptional()
  @IsString({ each: true })
  "uid"?: string[];

  /**
   * 激活时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "activateAt_gte"?: Date;

  /**
   * 激活时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "activateAt_gt"?: Date;

  /**
   * 激活时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "activateAt_lt"?: Date;

  /**
   * 激活时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "activateAt_lte"?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];

  /**
   * 销售状态
   */
  @IsOptional()
  @IsEnum(DeviceStatus, { each: true })
  @ApiProperty({
    enum: DeviceStatus,
    enumName: "DeviceStatus",
    isArray: true,
  })
  "status"?: DeviceStatus[];

  /**
   * 异常状态
   */
  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({
    enum: DeviceAbnormalState,
    enumName: "DeviceAbnormalState",
    isArray: true,
  })
  "abnormalStates"?: DeviceAbnormalState[];

  /**
   * 生产批次
   */
  @IsOptional()
  @IsString({ each: true })
  "mfrWeek"?: string[];

  /**
   * 库存状态
   */
  @IsOptional()
  @IsEnum(DeviceStockStatus, { each: true })
  @ApiProperty({
    enum: DeviceStockStatus,
    enumName: "DeviceStockStatus",
    isArray: true,
  })
  "stockState.status"?: DeviceStockStatus[];

  /**
   * 出入库类型
   */
  @IsOptional()
  @IsEnum(StockTxnOutboundType)
  @ApiProperty({
    enum: StockTxnOutboundType,
    enumName: "StockTxnOutboundType",
  })
  "stockState.outboundType"?: StockTxnOutboundType;

  /**
   * 最新出入库时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "stockState.updateAt"?: Date;

  /**
   * 最新出入库时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "stockState.updateAt_gte"?: Date;

  /**
   * 最新出入库时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "stockState.updateAt_gt"?: Date;

  /**
   * 最新出入库时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "stockState.updateAt_lt"?: Date;

  /**
   * 最新出入库时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "stockState.updateAt_lte"?: Date;

  /**
   * 经销商ID
   */
  @IsOptional()
  @IsString({ each: true })
  @IsMongoId({ each: true })
  "stockState.reseller"?: string[];

  /**
   * 设备 SN
   */
  @IsOptional()
  @IsString({ each: true })
  "sn"?: string[];

  /**
   * SKU
   */
  @IsOptional()
  @IsString({ each: true })
  "sku"?: string[];

  /**
   * 设备系列
   */
  @IsOptional()
  @IsString({ each: true })
  "seriesId"?: string[];

  /**
   * 销售渠道
   */
  @IsOptional()
  @IsString({ each: true })
  "sellerId"?: string[];

  /**
   * 制造商
   */
  @IsOptional()
  @IsString({ each: true })
  "mfrId"?: string[];

  /**
   * 销售订单号
   */
  @IsOptional()
  @IsString({ each: true })
  "salesOrderNo"?: string[];
}
