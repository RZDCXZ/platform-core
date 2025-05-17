import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Partner } from "src/partner";

/**
 * 同步来源
 */
export enum SyncSource {
  /**
   * 旺店通
   */
  WDT = "WDT",
}

/**
 * 同步状态
 */
export enum SyncStatus {
  /**
   * 待同步
   */
  PENDING = "PENDING",
  /**
   * 同步中
   */
  SYNCING = "SYNCING",
  /**
   * 同步成功
   */
  SUCCESS = "SUCCESS",
  /**
   * 同步失败
   */
  FAILED = "FAILED",
}

/**
 * 同步结果统计
 */
@Schema({ _id: false })
export class SyncResultDoc {
  /**
   * 总条数
   */
  @IsNumber()
  @Prop()
  total!: number;

  /**
   * 成功条数
   */
  @IsNumber()
  @Prop()
  success!: number;

  /**
   * 失败条数
   */
  @IsNumber()
  @Prop()
  failed!: number;
}

const SyncResultSchema = SchemaFactory.createForClass(SyncResultDoc);

@Schema()
export class ERPSyncRecordDoc {
  /**
   * 同步表格
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  input!: string;

  /**
   * 文件名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  filename!: string;

  /**
   * 同步来源
   */
  @IsNotEmpty()
  @IsEnum(SyncSource)
  @ApiProperty({
    enum: SyncSource,
    enumName: "SyncSource",
  })
  @Prop()
  source!: SyncSource;

  /**
   * 同步状态
   */
  @IsOptional()
  @IsEnum(SyncStatus)
  @ApiProperty({
    enum: SyncStatus,
    enumName: "SyncStatus",
  })
  @Prop({ default: SyncStatus.PENDING })
  status?: SyncStatus;

  /**
   * 同步结果统计
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => SyncResultDoc)
  @Prop({ type: SyncResultSchema })
  result?: SyncResultDoc;

  /**
   * 同步日志
   */
  @IsOptional()
  @IsString()
  @Prop()
  log?: string;

  /**
   * 合作伙伴
   */
  @IsNotEmpty()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Partner.name,
    autopopulate: true,
  })
  partner!: Partner;
}

export const ERPSyncRecordSchema = helper(
  SchemaFactory.createForClass(ERPSyncRecordDoc),
);

// 添加自动填充插件
ERPSyncRecordSchema.plugin(autopopulate);

export class ERPSyncRecord extends IntersectionType(
  ERPSyncRecordDoc,
  MongoEntity,
) {}
export type ERPSyncRecordDocument = ERPSyncRecord & Document;
