import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { DevicePlatform , UserDeviceBaseDoc } from "@repo/shared-module/user-device/entities/user-device.entity";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty, IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";
import { Provider } from "src/provider/entities/provider.entity";

export { DevicePlatform };

@Schema({ collection: "push_devices" })
export class DeviceDoc extends UserDeviceBaseDoc {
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
  @IsString()
  @ApiProperty({ description: "用户 ID" })
  @Prop()
  userId!: string;

  /**
   * 提供商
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
   * 设备平台，如"iOS"、"Android"、"HarmonyOS"
   */
  @IsOptional()
  @IsEnum(DevicePlatform)
  @ApiProperty({
    description: "设备平台",
    enum: DevicePlatform,
    example: DevicePlatform.ANDROID,
  })
  @Prop({
    type: String,
    enum: DevicePlatform,
  })
  platform?: DevicePlatform;
}
export const DeviceSchema = helper(SchemaFactory.createForClass(DeviceDoc));

export class Device extends IntersectionType(DeviceDoc, MongoEntity) {}
export type DeviceDocument = Device & Document;
DeviceSchema.plugin(autopopulate);
