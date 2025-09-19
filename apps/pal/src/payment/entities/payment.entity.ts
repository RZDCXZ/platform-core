import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { PaymentBaseDoc } from "@repo/shared-module/payment/entities/payment.entity";
import { IsMongoId, IsOptional } from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Order } from "src/order";
import { Subscription } from "src/subscription";

@Schema()
export class PaymentDoc extends PaymentBaseDoc {
  /**
   * 订阅
   */
  @IsOptional()
  @IsMongoId()
  // FIXME: 这里用 Subscription.name test 时会报错，是forwardRef 导致的,暂时用字符串这种方式解决了
  @Prop({
    type: String,
    ref: "Subscription",
    autopopulate: true,
  })
  subscription?: Subscription;

  /**
   * 订单
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: Order.name,
    autopopulate: true,
  })
  order?: Order;
}

export const PaymentSchema = helper(SchemaFactory.createForClass(PaymentDoc));
export class Payment extends IntersectionType(PaymentDoc, MongoEntity) {}
export type PaymentDocument = Payment & Document;

// auto populate
PaymentSchema.plugin(autopopulate);
