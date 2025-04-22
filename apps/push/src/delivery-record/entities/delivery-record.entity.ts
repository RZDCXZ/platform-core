import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsJSON,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

import { helper } from "src/lib/mongoose-helper";
import {
  AppPushContent,
  AppPushContentSchema,
  EmailContent,
  EmailContentSchema,
  InboxContent,
  InboxContentSchema,
  MessageChannel,
  SMSContent,
  SMSContentSchema,
} from "src/message/entities/message.entity";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

// 投递状态枚举
export enum DeliveryStatus {
  PENDING = "PENDING", // 待发送
  SENDING = "SENDING", // 发送中
  SENT = "SENT", // 已发送
  DELIVERED = "DELIVERED", // 已送达
  READ = "READ", // 已读取
  FAILED = "FAILED", // 发送失败
  RECALLED = "RECALLED", // 已撤回
  EXPIRED = "EXPIRED", // 已过期
}

@Schema({ _id: false })
export class DeliveryRecordContentDoc {
  @IsOptional()
  @Type(() => AppPushContent)
  @Prop({ type: AppPushContentSchema })
  @ValidateNested()
  appPush?: AppPushContent;

  @IsOptional()
  @Type(() => InboxContent)
  @Prop({ type: InboxContentSchema })
  @ValidateNested()
  inbox?: InboxContent;

  @IsOptional()
  @Type(() => SMSContent)
  @Prop({ type: SMSContentSchema })
  @ValidateNested()
  sms?: SMSContent;

  @IsOptional()
  @Type(() => EmailContent)
  @Prop({ type: EmailContentSchema })
  @ValidateNested()
  email?: EmailContent;
}
export const DeliveryRecordContentSchema = helper(
  SchemaFactory.createForClass(DeliveryRecordContentDoc),
);
export class DeliveryRecordContent extends DeliveryRecordContentDoc {}

@Schema({ collection: "push_deliveryrecords" })
export class DeliveryRecordDoc extends MongoBaseDoc {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  projectId!: string;

  /**
   * 消息ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  messageId!: string;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  userId!: string;

  /**
   * 接收人ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  recipientId!: string;

  /**
   * 渠道类型
   */
  @IsNotEmpty()
  @IsEnum(MessageChannel)
  @ApiProperty({ enum: MessageChannel, enumName: "MessageChannel" })
  @Prop()
  channel!: MessageChannel;

  /**
   * 支持的语言列表
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  language!: string; // 支持的语言列表

  /**
   * 渠道特定内容 - 每个渠道独立配置
   */
  @IsOptional()
  @Type(() => DeliveryRecordContent)
  @Prop({ type: DeliveryRecordContentSchema })
  @ValidateNested()
  contents?: DeliveryRecordContent;
  /**
   * 提供商ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  providerId!: string; // 提供商ID

  /**
   * 投递状态
   */
  @IsNotEmpty()
  @IsEnum(DeliveryStatus)
  @ApiProperty({ enum: DeliveryStatus, enumName: "DeliveryStatus" })
  @Prop()
  status!: DeliveryStatus;

  /**
   * 设备ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  deviceId?: string;

  /**
   * 平台
   */
  @IsOptional()
  @IsString()
  @Prop()
  platform?: string;

  /**
   * 提供商消息ID
   */
  @IsOptional()
  @IsString()
  @Prop()
  providerMsgId?: string;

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
   * 下次重试时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  retryAt?: Date;

  /**
   * 元数据
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  extras?: string;
}

export const DeliveryRecordSchema = helper(
  SchemaFactory.createForClass(DeliveryRecordDoc),
);

export class DeliveryRecord extends IntersectionType(
  DeliveryRecordDoc,
  MongoEntity,
) {}
export type DeliveryRecordDocument = DeliveryRecord & Document;

DeliveryRecordSchema.index(
  { messageId: 1, userId: 1, channel: 1 },
  { unique: true },
);
