import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsHexColor,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { MediaAssets } from "src/common/media-assets.entity";
import { Gender, Person } from "src/common/person";
import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";
import { Tag } from "src/tag";
import { TunedLLM } from "src/tuned-llm";
import { Voice } from "src/voice";

export enum CharacterType {
  IP = "IP",
  PRESET = "PRESET",
}

export class CharacterMediaAssets {
  /**
   * 头像
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  avatar?: MediaAssets;

  /**
   * 广告头像
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  advertiseAvatar?: MediaAssets;

  /**
   * 肖像
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  portrait?: MediaAssets;

  /**
   * 背景
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  background?: MediaAssets;
}

@Schema()
@SortFields(["deviceNum", "displayOrder"])
export class CharacterDoc {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(CharacterType)
  @ApiProperty({
    enum: CharacterType,
    enumName: "CharacterType",
  })
  @Prop()
  type: CharacterType;

  /**
   * 年龄
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  age?: number;

  /**
   * 动画师
   */
  @IsOptional()
  @Prop({ type: Person })
  animator?: Person;

  /**
   * 头像
   */
  @IsOptional()
  @IsString()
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
  @Prop()
  bgColor?: string;

  /**
   * 设计师
   */
  @IsOptional()
  @Prop({ type: Person })
  designer?: Person;

  /**
   * 使用设备数量
   */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  @Prop({ default: 0 })
  deviceNum?: number;

  /**
   * 角色性别
   */
  @IsOptional()
  @IsEnum(Gender)
  @ApiProperty({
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
  @Prop()
  intro?: string;

  /**
   * 角色名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * 参数
   */
  @IsOptional()
  @IsString()
  @Prop()
  parameter?: string;

  /**
   * 肖像图的 URL
   */
  @IsOptional()
  @IsString()
  @Prop()
  portraitPhotoUrl?: string;

  /**
   * 提示语
   */
  @IsOptional()
  @IsString()
  @Prop()
  prompt?: string;

  /**
   * 背景故事
   */
  @IsOptional()
  @IsString()
  @Prop()
  story?: string;

  /**
   * 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({
    type: [
      {
        type: SchemaTypes.ObjectId,
        ref: Tag.name,
        autopopulate: true,
      },
    ],
  })
  tags?: Tag[];

  /**
   * 预训练大模型
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: TunedLLM.name,
    autopopulate: true,
  })
  tunedLLM?: TunedLLM;

  /**
   * 声音资源
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: Voice.name,
    autopopulate: true,
  })
  voice?: Voice;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  displayOrder?: number;

  /**
   * 系列编码列表
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @Prop()
  series?: number[];

  /**
   * 关键词
   */
  @IsOptional()
  @IsString()
  @Prop()
  keywords?: string;

  /**
   * 媒体资源
   */
  @IsOptional()
  @Prop({ type: CharacterMediaAssets })
  mediaAssets?: CharacterMediaAssets;

  /**
   * 布局
   */
  @IsOptional()
  @IsString()
  @Prop()
  layout?: string;

  /**
   * 年龄 字符串
   */
  @IsOptional()
  @IsString()
  @Prop()
  ageString?: string;

  /**
   * 性别 字符串
   */
  @IsOptional()
  @IsString()
  @Prop()
  genderString?: string;

  /**
   * 触发器总数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  triggerCount?: number;

  /**
   * 小塑像总数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  figurineCount?: number;
}

export const CharacterSchema = helper(
  SchemaFactory.createForClass(CharacterDoc),
);
export class Character extends IntersectionType(CharacterDoc, MongoEntity) {}
export type CharacterDocument = Character & Document;

// auto populate
CharacterSchema.plugin(autopopulate);
