import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";

@Schema({ collection: "push_devices" })
export class DeviceDoc extends MongoBaseDoc {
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
   * 用户 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @ApiProperty({ description: "用户 ID" })
  @Prop()
  userId!: string;

  /**
   * 提供商ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  providerId!: string;

  /**
   * 推送令牌 如极光RID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  deviceToken!: string;

  /**
   * 设备平台，如"iOS"、"Android"、"HarmonyOS"
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  platform!: string;

  /**
   * 设备型号信息
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  deviceModel!: string;

  /**
   * 最后活跃时间
   */
  @IsOptional()
  @IsDate()
  @Prop()
  lastActiveTime?: Date;
}
export const DeviceSchema = helper(SchemaFactory.createForClass(DeviceDoc));

export class Device extends IntersectionType(DeviceDoc, MongoEntity) {}
export type DeviceDocument = Device & Document;
DeviceSchema.plugin(autopopulate);
