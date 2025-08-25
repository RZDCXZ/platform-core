import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { Person } from "src/common/person";

import { CharacterDoc } from "../entities/character.entity";

export class CreateCharacterDto extends OmitType(CharacterDoc, [
  "tags",
  "tunedLLM",
  "voice",
  "deviceNum",
  "triggerCount",
  "figurineCount",
  "animator",
  "avatar",
  "bgColor",
  "designer",
  "intro",
  "portraitPhotoUrl",
  "prompt",
] as const) {
  /**
   * 动画师
   */
  @IsOptional()
  @ApiProperty({
    type: Person,
    description: "动画师",
    required: false,
  })
  animator?: Person;
  /**
   * 头像
   */
  @IsOptional()
  @IsString()
  avatar?: string;
  /**
   * 主题颜色
   */
  @IsOptional()
  @IsString()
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
  designer?: Person;
  /**
   * 角色介绍
   */
  @IsOptional()
  @IsString()
  intro?: string;
  /**
   * 肖像图的 URL
   */
  @IsOptional()
  @IsString()
  portraitPhotoUrl?: string;
  /**
   * 提示语
   */
  @IsOptional()
  @IsString()
  prompt?: string;
  /**
   * 标签
   */
  @IsOptional()
  @IsMongoId({ each: true })
  tagIds?: string[];

  /**
   * 预训练模型Id
   */
  @IsOptional()
  @IsMongoId()
  tunedLLMId?: string;

  /**
   * 声音资源Id
   */
  @IsOptional()
  @IsMongoId()
  voiceId?: string;
}
