import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

import {
  PodcastMediaAssets,
  PodcastMediaAssetsSchema,
} from "./podcast-media-assets.entity";
import { PodcastSetting, PodcastSettingSchema } from "./podcast-setting.entity";

export class PodcastBaseDoc {
  /**
   * 播客名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "播客名称",
    required: true,
  })
  title!: string;

  /**
   * 播客描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "播客描述",
    required: false,
  })
  description?: string;

  /**
   * 封面图
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => PodcastMediaAssets)
  @Prop({ type: PodcastMediaAssetsSchema })
  @ApiProperty({
    type: PodcastMediaAssets,
    description: "封面图",
    required: false,
  })
  mediaAssets?: PodcastMediaAssets;

  /**
   * 播客设置
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => PodcastSetting)
  @Prop({ type: PodcastSettingSchema })
  @ApiProperty({
    type: PodcastSetting,
    description: "播客设置",
    required: false,
  })
  settings?: PodcastSetting;

  /**
   * 提示词
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "提示词",
    required: false,
  })
  prompt?: string;

  /**
   * 关联的虚拟设备数量
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "关联的虚拟设备数量",
    required: false,
  })
  virtualDeviceCount?: number;
}
