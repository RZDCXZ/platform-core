import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNotEmpty } from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { SortFields } from 'src/lib/sort';
import { MongoEntity } from 'src/mongo';

@SortFields(['cutoffTime'])
@Schema()
export class StockHourlySnapshotDoc {
  // 截止时间
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  cutoffTime: Date;

  // 可销售数量
  @IsNotEmpty()
  @Prop()
  availableStock: number;

  // 待销毁数量
  @IsNotEmpty()
  @Prop()
  toBeDestroyed: number;

  // 已经销毁数量
  @IsNotEmpty()
  @Prop()
  destroyed: number;

  // 待收货数量
  @IsNotEmpty()
  @Prop()
  toBeReceived: number;

  // 异常出货数量
  @IsNotEmpty()
  @Prop()
  abnormalShipped: number;

  // 待发货数量
  @IsNotEmpty()
  @Prop()
  toBeShipped: number;

  // 仅退款数量
  @IsNotEmpty()
  @Prop()
  refundOnly: number;

  // 销毁后仍在使用数量
  @IsNotEmpty()
  @Prop()
  usedAfterDestroyed: number;
}

export const StockHourlySnapshotSchema = helper(
  SchemaFactory.createForClass(StockHourlySnapshotDoc),
);

export class StockHourlySnapshot extends IntersectionType(
  StockHourlySnapshotDoc,
  MongoEntity,
) {}
export type StockHourlySnapshotDocument = StockHourlySnapshot & Document;

StockHourlySnapshotSchema.index({ cutoffTime: 1 }, { unique: true });
