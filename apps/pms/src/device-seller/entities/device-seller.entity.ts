import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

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
}

export const DeviceSellerSchema = helper(
  SchemaFactory.createForClass(DeviceSellerDoc),
);
export class DeviceSeller extends IntersectionType(
  DeviceSellerDoc,
  MongoEntity,
) {}
export type DeviceSellerDocument = DeviceSeller & Document;
