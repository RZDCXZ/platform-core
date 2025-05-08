import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import {
  IsArray,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import {
  MessageResource,
  MessageType,
  PublishMessage,
} from "src/publish-message/entities/publish-message.entity";

export enum InboxMessageStatus {
  /**
   * 已读
   */
  READ = "READ",

  /**
   * 未读
   */
  UNREAD = "UNREAD",
}

@Schema()
export class InboxMessageDoc {
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  uid: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: PublishMessage.name,
    autopopulate: true,
  })
  publishMessage: PublishMessage;

  /**
   * 状态
   */
  @IsNotEmpty()
  @IsEnum(InboxMessageStatus)
  @ApiProperty({
    enum: InboxMessageStatus,
    enumName: "InboxMessageStatus",
  })
  @Prop({ default: InboxMessageStatus.UNREAD })
  status: InboxMessageStatus;

  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(MessageType)
  @ApiProperty({
    enum: MessageType,
    enumName: "MessageType",
  })
  @Prop()
  type: MessageType;

  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title: string;

  /**
   * 副标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  subtitle: string;

  /**
   * Text格式内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  contentTxt?: string;

  /**
   * Markdown格式内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  contentMd?: string;

  /**
   * 涉及资源列表
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [MessageResource],
    default: [],
  })
  resources?: MessageResource[];

  /**
   * 相关链接
   */
  @IsOptional()
  @IsString()
  @Prop()
  url?: string;
}

export const InboxMessageSchema = helper(
  SchemaFactory.createForClass(InboxMessageDoc),
);
export class InboxMessage extends IntersectionType(
  InboxMessageDoc,
  MongoEntity,
) {}
export type InboxMessageDocument = InboxMessage & Document;

// auto populate
InboxMessageSchema.plugin(autopopulate);
