import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsEmail,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { helper } from 'src/lib/mongoose-helper';
import { MessageType } from 'src/message/entities/message.entity';
import { MongoBaseDoc, MongoEntity } from 'src/mongo';

@Schema({ _id: false })
export class NotificationDoc {
  /**
   * 勿扰开始时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  doNotDisturbStart?: Date;

  /**
   * 勿扰结束时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  doNotDisturbEnd?: Date; // 勿扰结束时间

  /**
   * 勿扰时区
   */
  @IsOptional()
  @IsString()
  @Prop()
  doNotDisturbTimeZone?: string; // 勿扰时区

  /**
   * 允许的通知类型
   */
  @IsNotEmpty()
  @IsArray()
  @IsEnum(MessageType, { each: true })
  @ApiProperty({
    enum: MessageType,
    enumName: 'MessageType',
    isArray: true,
  })
  @Prop()
  allowedNotificationTypes!: MessageType[];
  /**
   * 屏蔽的通知类型
   */
  @IsNotEmpty()
  @IsArray()
  @IsEnum(MessageType, { each: true })
  @ApiProperty({
    enum: MessageType,
    enumName: 'MessageType',
    isArray: true,
  })
  @Prop()
  blockedNotificationTypes!: MessageType[];
}
export const NotificationSchema = SchemaFactory.createForClass(NotificationDoc);
export class Notification extends NotificationDoc {}

@Schema({ _id: false })
export class UserPreferenceDoc {
  @IsNotEmpty()
  @Type(() => Notification)
  @Prop({ type: NotificationSchema })
  @ValidateNested()
  notification!: Notification;
}
export const UserPreferenceSchema =
  SchemaFactory.createForClass(UserPreferenceDoc);
export class UserPreference extends UserPreferenceDoc {}

@Schema({ collection: 'push_recipients' })
export class RecipientDoc extends MongoBaseDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({ unique: true })
  userId!: string;

  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  projectId!: string;

  /**
   * 电子邮箱
   */
  @IsOptional()
  @IsEmail()
  @Prop()
  email?: string;

  /**
   * 手机号码
   */
  @IsOptional()
  @IsString()
  @Prop()
  phone?: string;

  /**
   * 主要语言 ['zh-CN', 'en-US'] 按优先级排序
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({ type: [String] })
  language!: string[];

  /**
   * 设备令牌数组
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({ type: [String] })
  deviceTokens?: string[];

  /**
   * 最后活跃时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  lastActiveTime?: Date;

  /**
   * 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({ type: [String] })
  tags?: string[];

  /**
   * 偏好设置
   */
  @IsNotEmpty()
  @Type(() => UserPreference)
  @Prop({ type: UserPreferenceSchema })
  @ValidateNested()
  preferences!: UserPreference;
}

export const RecipientSchema = helper(
  SchemaFactory.createForClass(RecipientDoc),
);

export class Recipient extends IntersectionType(RecipientDoc, MongoEntity) {}
export type RecipientDocument = Recipient & Document;
