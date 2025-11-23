import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

import { MongoBaseDoc } from "../../common/mongo";

export class AudioTrackBaseDoc extends MongoBaseDoc {
  /**
   * 歌曲标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "歌曲标题",
    required: true,
  })
  title!: string;

  /**
   * 存储地址
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "存储地址",
    required: true,
  })
  url!: string;

  /**
   * 歌曲描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "歌曲描述",
    required: false,
  })
  description?: string;

  /**
   * 作者
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "作者",
    required: false,
  })
  artist?: string;

  /**
   * 歌词
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "歌词",
    required: false,
  })
  lyrics?: string;

  /**
   * 风格
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "风格",
    required: false,
  })
  genre?: string;

  /**
   * 封面图片URL
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "封面图片URL",
    required: false,
  })
  coverUrl?: string;

  /**
   * 发布时间
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "发布时间",
    required: false,
  })
  publishTime?: string;

  /**
   * 专辑名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "专辑名称",
    required: false,
  })
  albumName?: string;

  /**
   * 歌曲时长（毫秒）
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "歌曲时长（毫秒）",
    required: false,
  })
  durationMillisec?: number;

  /**
   * 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop([String])
  @ApiProperty({
    type: [String],
    description: "标签",
    required: false,
  })
  tags?: string[];
}
