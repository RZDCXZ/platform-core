import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEmail,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";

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
   * 允许的通知tag
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  allowedNotificationTags?: string[];
  /**
   * 屏蔽的通知tag
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  blockedNotificationTags?: string[];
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

@Schema({ collection: "push_recipients" })
export class RecipientDoc extends MongoBaseDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({ unique: true })
  userId!: string;

  /**
   * 项目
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

RecipientSchema.plugin(autopopulate);
