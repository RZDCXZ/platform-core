import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsHexColor,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

import { CharacterMediaAssets } from "./character-media-assets.entity";
import { CharacterPrompts } from "./character-prompts.entity";
import { CharacterType } from "./enums";
import { Gender } from "../../common/entities/enums";
import { Person } from "../../common/entities/person.entity";
import { SortFields } from "../../common/sort";

@SortFields(["deviceNum", "displayOrder"])
export class CharacterBaseDoc {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(CharacterType)
  @ApiProperty({
    type: String,
    description: "类型",
    required: true,
    enum: CharacterType,
    enumName: "CharacterType",
  })
  @Prop()
  type!: CharacterType;

  /**
   * 年龄
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    description: "年龄",
    required: false,
  })
  @Prop()
  age?: number;

  /**
   * 动画师
   */
  @IsOptional()
  @ApiProperty({
    type: Person,
    description: "动画师",
    required: false,
  })
  @Prop({ type: Person })
  animator?: Person;

  /**
   * 头像
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "头像",
    required: false,
  })
  @Prop()
  avatar?: string;

  /**
   * 主题颜色
   *
   * 格式 #hexstring
   *
   * @example #ffffff
   */
  @IsOptional()
  @IsHexColor()
  @ApiProperty({
    type: String,
    description: "主题颜色",
    required: false,
    example: "#ffffff",
  })
  @Prop()
  bgColor?: string;

  /**
   * 设计师
   */
  @IsOptional()
  @ApiProperty({
    type: Person,
    description: "设计师",
    required: false,
  })
  @Prop({ type: Person })
  designer?: Person;

  /**
   * 使用设备数量
   */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    description: "使用设备数量",
    required: false,
    default: 0,
    minimum: 0,
  })
  @Prop({ default: 0 })
  deviceNum?: number;

  /**
   * 角色性别
   */
  @IsOptional()
  @IsEnum(Gender)
  @ApiProperty({
    type: String,
    description: "角色性别",
    required: false,
    enum: Gender,
    enumName: "Gender",
  })
  @Prop()
  gender?: Gender;

  /**
   * 角色介绍
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "角色介绍",
    required: false,
  })
  @Prop()
  intro?: string;

  /**
   * 角色名称
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    description: "角色名称",
    required: true,
  })
  @Prop()
  name!: string;

  /**
   * 参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "参数",
    required: false,
  })
  @Prop()
  parameter?: string;

  /**
   * 肖像图的 URL
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "肖像图的 URL",
    required: false,
  })
  @Prop()
  portraitPhotoUrl?: string;

  /**
   * 提示语
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "提示语",
    required: false,
  })
  @Prop()
  prompt?: string;

  /**
   * 背景故事
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "背景故事",
    required: false,
  })
  @Prop()
  story?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    description: "展示顺序",
    required: false,
    default: 0,
  })
  @Prop({ default: 0 })
  displayOrder?: number;

  /**
   * 系列编码列表
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @ApiProperty({
    type: [Number],
    description: "系列编码列表",
    required: false,
  })
  @Prop()
  series?: number[];

  /**
   * 关键词
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "关键词",
    required: false,
  })
  @Prop()
  keywords?: string;

  /**
   * 媒体资源
   */
  @IsOptional()
  @ApiProperty({
    type: CharacterMediaAssets,
    description: "媒体资源",
    required: false,
  })
  @Prop({ type: CharacterMediaAssets })
  mediaAssets?: CharacterMediaAssets;

  /**
   * 布局
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "布局",
    required: false,
  })
  @Prop()
  layout?: string;

  /**
   * 年龄 字符串
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "年龄 字符串",
    required: false,
  })
  @Prop()
  ageString?: string;

  /**
   * 性别 字符串
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "性别 字符串",
    required: false,
  })
  @Prop()
  genderString?: string;

  /**
   * 触发器总数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    description: "触发器总数",
    required: false,
    default: 0,
  })
  @Prop({ default: 0 })
  triggerCount?: number;

  /**
   * 小塑像总数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    description: "小塑像总数",
    required: false,
    default: 0,
  })
  @Prop({ default: 0 })
  figurineCount?: number;

  /**
   * 角色提示词
   */
  @IsOptional()
  @ApiProperty({
    type: CharacterPrompts,
    description: "角色提示词",
    required: false,
  })
  @Prop({ type: CharacterPrompts })
  characterPrompts?: CharacterPrompts;
}
