import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { GeneralCampaign } from "src/general-campaign";
import { helper } from "src/lib/mongoose-helper";
import {
  MongoBaseDocWithSoftDelete,
  MongoEntityWithSoftDelete,
} from "src/mongo";
import { Order } from "src/order/entities/order.entity";
import { Subscription } from "src/subscription";

@Schema()
export class GiftCardDoc extends MongoBaseDocWithSoftDelete {
  /**
   * 通用礼品卡促销
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: GeneralCampaign.name,
    autopopulate: true,
  })
  generalCampaign: GeneralCampaign;

  /**
   * 销售渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  deviceSellerId: string;

  /**
   * 制造商 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  deviceMfrId: string;

  /**
   * 启用状态
   */
  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    type: Boolean,
    description: "是否启用",
    required: true,
    default: true,
  })
  @Prop({ default: true })
  isActive?: boolean = true;

  /**
   * 批次
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  week: string;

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
  subscription?: Subscription;
}

export const GiftCardSchema = helper(SchemaFactory.createForClass(GiftCardDoc));
export class GiftCard extends IntersectionType(
  GiftCardDoc,
  MongoEntityWithSoftDelete,
) {}
export type GiftCardDocument = GiftCard & Document;

// auto populate
GiftCardSchema.plugin(autopopulate);
