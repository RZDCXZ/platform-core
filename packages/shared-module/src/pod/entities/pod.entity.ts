import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from "class-validator";

import { MongoBaseDoc } from "../../common/mongo/mongo.entity";

import { PodSetting, PodSettingSchema } from "./pod-setting.entity";
import { PodType } from "./enums";

@Schema()
export class PodBaseDoc extends MongoBaseDoc {
  /**
   * 泡泡屋编号
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  @ApiProperty({
    type: String,
    description: "泡泡屋编号",
    required: true,
  })
  digitalId!: string;

  /**
   * 泡泡屋名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "泡泡屋名称",
    required: true,
  })
  title!: string;

  /**
   * 泡泡屋类型
   */
  @IsNotEmpty()
  @IsEnum(PodType)
  @ApiProperty({
    enum: PodType,
    enumName: "PodType",
    description: "泡泡屋类型",
    required: true,
  })
  @Prop()
  type!: PodType;

  /**
   * 已加入的成员数量
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop({ default: 1, min: 1 })
  @ApiProperty({
    type: Number,
    description: "已加入的成员数量",
    minimum: 1,
    default: 1,
    required: true,
  })
  memberCount!: number;

  /**
   * 泡泡屋设置
   */
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => PodSetting)
  @Prop({ type: PodSettingSchema })
  @ApiProperty({
    type: PodSetting,
    description: "泡泡屋设置",
    required: true,
  })
  settings!: PodSetting;
}
