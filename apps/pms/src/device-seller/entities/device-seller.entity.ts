import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum LicenseType {
  /**
   * 中国大陆入网许可证
   */
  MIIT = "MIIT",
}

@Schema()
export class DeviceSellerDoc {
  /**
   * 销售渠道名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  sellerName: string;

  /**
   * 销售渠道编号
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop({ unique: true })
  sellerNo: number;

  @IsOptional()
  @IsArray()
  @IsEnum(LicenseType, { each: true })
  @ApiProperty({
    enum: LicenseType,
    isArray: true,
  })
  @Prop({ default: [] })
  licenseType?: string[];
}

export const DeviceSellerSchema = helper(
  SchemaFactory.createForClass(DeviceSellerDoc),
);
export class DeviceSeller extends IntersectionType(
  DeviceSellerDoc,
  MongoEntity,
) {}
export type DeviceSellerDocument = DeviceSeller & Document;
