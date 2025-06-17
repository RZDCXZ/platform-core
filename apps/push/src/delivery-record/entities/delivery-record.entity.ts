import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { ChannelType, Message } from "src/message/entities/message.entity";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";
import { Provider } from "src/provider/entities/provider.entity";
import { Recipient } from "src/recipient/entities/recipient.entity";

// 投递记录状态枚举
export enum DeliveryRecordStatus {
  PENDING = "PENDING", // 待发送
  SENDING = "SENDING", // 发送中
  SENT = "SENT", // 已发送
  DELIVERED = "DELIVERED", // 已送达
  READ = "READ", // 已读取
  FAILED = "FAILED", // 发送失败
  REVOKED = "REVOKED", // 已撤回
  EXPIRED = "EXPIRED", // 已过期
}

@Schema({ collection: "push_deliveryrecords" })
@SortFields(["sendAt", "deliveredAt", "readAt", "retryAt", "status"])
export class DeliveryRecordDoc extends MongoBaseDoc {
  /**
   * 项目Id，auto populate
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Project",
    autopopulate: true,
  })
  project!: Project;

  /**
   * 消息Id，auto populate
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Message",
    autopopulate: true,
  })
  message!: Message;

  /**
   * 收件人Id，auto populate
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Recipient",
    autopopulate: true,
  })
  recipient!: Recipient;

  /**
   * 提供商Id，auto populate
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Provider",
    autopopulate: true,
  })
  provider!: Provider;

  /**
   * 渠道类型
   */
  @IsNotEmpty()
  @IsEnum(ChannelType)
  @ApiProperty({
    enum: ChannelType,
    enumName: "ChannelType",
  })
  @Prop()
  channelType!: ChannelType;

  /**
   * 自定义用户Id
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  userId!: string;

  /**
   * 服务商消息Id
   */
  @IsOptional()
  @IsString()
  @Prop()
  providerMsgId?: string;

  /**
   * 投递记录状态
   */
  @IsNotEmpty()
  @IsEnum(DeliveryRecordStatus)
  @ApiProperty({
    enum: DeliveryRecordStatus,
    enumName: "DeliveryRecordStatus",
  })
  @Prop()
  status!: DeliveryRecordStatus;

  /**
   * 错误代码
   */
  @IsOptional()
  @IsString()
  @Prop()
  errorCode?: string;

  /**
   * 错误信息
   */
  @IsOptional()
  @IsString()
  @Prop()
  errorMessage?: string;

  /**
   * 发送时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  sendAt?: Date;

  /**
   * 送达时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  deliveredAt?: Date;

  /**
   * 阅读时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  readAt?: Date;

  /**
   * 重试次数
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  retryCount?: number;

  /**
   * 重试时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  retryAt?: Date;

  /**
   * 消息队列的jobId
   */
  @IsOptional()
  @IsString()
  @Prop()
  jobId?: string;
}

export const DeliveryRecordSchema = helper(
  SchemaFactory.createForClass(DeliveryRecordDoc),
);

export class DeliveryRecord extends IntersectionType(
  DeliveryRecordDoc,
  MongoEntity,
) {}

export type DeliveryRecordDocument = DeliveryRecord & Document;

DeliveryRecordSchema.plugin(autopopulate);
