import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

import { AlbumAssets } from "./album-assets.entity";
import { MongoBaseDoc } from "../../common/mongo/mongo.entity";

export class AlbumBaseDoc extends MongoBaseDoc {
  /**
   * 专辑标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "专辑标题",
    required: true,
  })
  title!: string;

  /**
   * 专辑描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "专辑描述",
    required: false,
  })
  description?: string;

  /**
   * 专辑相关资源配置，如封面、背景图
   */
  @IsOptional()
  @ApiProperty({
    type: AlbumAssets,
    description: "专辑相关资源配置，如封面、背景图",
    required: false,
  })
  @Prop({ type: AlbumAssets })
  albumAssets?: AlbumAssets;

  /**
   * 背景色，用于 APP 上 UI 展示颜色
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "背景色，用于 APP 上 UI 展示颜色",
    required: false,
  })
  bgColor?: string;

  /**
   * 适合年龄，值如：4 岁，16 岁+
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "适合年龄，值如：4 岁，16 岁+",
    required: false,
  })
  suitableAge?: string;

  /**
   * 当前专辑数量
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop({ default: 0 })
  @ApiProperty({
    type: Number,
    description: "当前专辑数量",
    required: true,
  })
  count!: number;
}
