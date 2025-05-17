import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsIP,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

export enum StockTxnMethod {
  /**
   * 直接操作
   */
  DIRECT = "DIRECT",

  /**
   * 批量操作
   */
  BATCH = "BATCH",
}

export enum StockTxnOutboundType {
  /**
   * 零售
   */
  RETAIL = "RETAIL",

  /**
   * 批发
   */
  WHOLESALE = "WHOLESALE",
}

export enum StockTxnType {
  /**
   * 入库
   */
  INBOUND = "INBOUND",

  /**
   * 出库
   */
  OUTBOUND = "OUTBOUND",
}

export enum StockTxnStatus {
  /**
   * 新建
   */
  CREATED = "CREATED",

  /**
   * 进行中
   */
  WORKING_INPROGRESS = "WORKING_INPROGRESS",

  /**
   * 完成
   */
  COMPLETED = "COMPLETED",
}

@Schema({ _id: false })
export class StockTxnFileRequest {
  /**
   * 文件链接
   */
  @IsNotEmpty()
  @IsUrl()
  @Prop()
  url: string;

  /**
   * 文件类型
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  mimeType: string;
}

@Schema({ _id: false })
export class StockTxnApiRequest {
  /**
   * 设备SN
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  deviceSn: string;

  /**
   * 设备ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  deviceId: string;

  /**
   * 出库经销商
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  reseller?: string;

  /**
   * 出库类型
   */
  @IsOptional()
  @IsEnum(StockTxnOutboundType)
  @ApiProperty({
    enum: StockTxnOutboundType,
    enumName: "StockTxnOutboundType",
  })
  @Prop()
  outboundType?: StockTxnOutboundType;
}

export enum StockTxnExceptionCode {
  /**
   * 设备sn缺失
   */
  DEVICE_SN_MISS = "DEVICE_SN_MISS",

  /**
   * 设备不存在
   */
  DEVICE_SN_NOT_FOUND = "DEVICE_SN_NOT_FOUND",

  /**
   * 出库类型缺失
   */
  OUTBOUND_TYPE_MISS = "OUTBOUND_TYPE_MISS",

  /**
   * 出库类型不匹配
   */
  OUTBOUND_TYPE_NOT_MATCH = "OUTBOUND_TYPE_NOT_MATCH",

  /**
   * 经销商不存在
   */
  RESELLER_NOT_FOUND = "RESELLER_NOT_FOUND",

  /**
   * 文件解析失败
   */
  FILE_PARSE_ERROR = "FILE_PARSE_ERROR",

  /**
   * 其他错误
   */
  UNKNOWN_ERROR = "UNKNOWN_ERROR",
}

@Schema({ _id: false })
export class StockTxnException {
  /**
   * 异常编码
   */
  @IsNotEmpty()
  @IsEnum(StockTxnExceptionCode)
  @ApiProperty({
    enum: StockTxnExceptionCode,
    enumName: "StockTxnExceptionCode",
  })
  @Prop()
  code: StockTxnExceptionCode;

  /**
   * 行数
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  rowNumber?: number;

  /**
   * 行数据
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  rowData?: string;

  /**
   * 错误信息
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  message?: string;
}

@Schema()
@SortFields(["completeAt"])
export class StockTxnDoc {
  /**
   * 方法
   */
  @IsNotEmpty()
  @IsEnum(StockTxnMethod)
  @ApiProperty({
    enum: StockTxnMethod,
    enumName: "StockTxnMethod",
  })
  @Prop()
  method: StockTxnMethod;

  /**
   * 批量操作
   */
  @IsOptional()
  @Type(() => StockTxnFileRequest)
  @Prop()
  fileRequest?: StockTxnFileRequest;

  /**
   * 直接操作
   */
  @IsOptional()
  @Type(() => StockTxnApiRequest)
  @Prop()
  apiRequest?: StockTxnApiRequest;

  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(StockTxnType)
  @ApiProperty({
    enum: StockTxnType,
    enumName: "StockTxnType",
  })
  @Prop()
  type: StockTxnType;

  /**
   * 完成时间
   */
  @IsOptional()
  @IsDate()
  @Prop()
  @Type(() => Date)
  completeAt?: Date;

  /**
   * 操作员的用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  uid: string;

  /**
   * 操作IP地址
   */
  @IsNotEmpty()
  @IsIP()
  @Prop()
  operateIp: string;

  /**
   * 本次出入库总数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  total?: number;

  /**
   * 本次出入库成功数量
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  success?: number;

  /**
   * 状态
   */
  @IsNotEmpty()
  @IsEnum(StockTxnStatus)
  @ApiProperty({
    enum: StockTxnStatus,
    enumName: "StockTxnStatus",
  })
  @Prop()
  status: StockTxnStatus;

  /**
   * 异常信息
   */
  @IsOptional()
  @Type(() => StockTxnException)
  @Prop({ type: [StockTxnException] })
  exceptions?: StockTxnException[];

  @IsOptional()
  @IsString()
  @Prop()
  notes?: string;
}

export const StockTxnSchema = helper(SchemaFactory.createForClass(StockTxnDoc));
export class StockTxn extends IntersectionType(StockTxnDoc, MongoEntity) {}
export type StockTxnDocument = StockTxn & Document;

StockTxnSchema.plugin(autopopulate);
