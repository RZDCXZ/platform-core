import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Campaign } from "src/campaign/entities/campaign.entity";
import { helper } from "src/lib/mongoose-helper";
import {
  MongoBaseDocWithSoftDelete,
  MongoEntityWithSoftDelete,
} from "src/mongo";
import { Order } from "src/order/entities/order.entity";
import { VirtualDevice } from "src/virtual-device/entities/virtual-device.entity";

@Schema()
export class DeviceGiftCardDoc extends MongoBaseDocWithSoftDelete {
  /**
   * 促销
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Campaign.name,
    autopopulate: true,
  })
  campaign: Campaign;

  /**
   * 卡号
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  code: string;

  /**
   * 促销有效期
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  expireAt: Date;

  /**
   * 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  tags?: string[];

  /**
   * 使用时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  useAt?: Date;

  /**
   * 用户 ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  uid?: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
   * 设备 SN
   */
  @IsOptional()
  @IsString()
  @Prop({
    unique: true,
    sparse: true,
  })
  sn?: string;

  /**
   * 虚拟设备
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: VirtualDevice.name,
    autopopulate: true,
  })
  virtualDevice: VirtualDevice;

  /**
   * 订单
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop({
    type: [
      {
        type: SchemaTypes.ObjectId,
        ref: Order.name,
        autopopulate: true,
      },
    ],
  })
  orders?: Order[];

  /**
   * 批量生成 Id
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  genRecordId?: string;

  /**
   * 订阅 ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: "Subscription",
    autopopulate: true,
  })
  subscription?: string;
}

export const DeviceGiftCardSchema = helper(
  SchemaFactory.createForClass(DeviceGiftCardDoc),
);
export class DeviceGiftCard extends IntersectionType(
  DeviceGiftCardDoc,
  MongoEntityWithSoftDelete,
) {}
export type DeviceGiftCardDocument = DeviceGiftCard & Document;

// auto populate
DeviceGiftCardSchema.plugin(autopopulate);
