import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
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
 * 导入状态
 */
export enum LicenseImportStatus {
  /**
   * 待导入
   */
  PENDING = "PENDING",
  /**
   * 进行中
   */
  PROCESSING = "PROCESSING",
  /**
   * 导入成功
   */
  SUCCESS = "SUCCESS",
  /**
   * 导入失败
   */
  FAILED = "FAILED",
}

/**
 * 导入结果统计
 */
@Schema({ _id: false })
export class LicenseImportResultDoc {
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

const LicenseImportResultSchema = SchemaFactory.createForClass(
  LicenseImportResultDoc,
);

@Schema()
export class LicenseImportRecordDoc {
  /**
   * 导入表格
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
   * 导入状态
   */
  @IsOptional()
  @IsEnum(LicenseImportStatus)
  @ApiProperty({
    enum: LicenseImportStatus,
    enumName: "LicenseImportStatus",
  })
  @Prop({ default: LicenseImportStatus.PENDING })
  status?: LicenseImportStatus;

  /**
   * 导入结果统计
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => LicenseImportResultDoc)
  @Prop({ type: LicenseImportResultSchema })
  result?: LicenseImportResultDoc;

  /**
   * 导入日志
   */
  @IsOptional()
  @IsString()
  @Prop()
  log?: string;

  /**
   * 已提交状态
   */
  @IsOptional()
  @IsBoolean()
  @Prop({ default: false })
  submitted?: boolean;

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

export const LicenseImportRecordSchema = helper(
  SchemaFactory.createForClass(LicenseImportRecordDoc),
);

// 添加自动填充插件
LicenseImportRecordSchema.plugin(autopopulate);

export class LicenseImportRecord extends IntersectionType(
  LicenseImportRecordDoc,
  MongoEntity,
) {}
export type LicenseImportRecordDocument = LicenseImportRecord & Document;
