import { Character, CharacterType, Gender } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/helpers";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsHexColor,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

import { MediaAssets } from "src/common/media-assets.entity";
import { Person } from "src/common/person";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";
import { PalAppVoice } from "src/voice";

import { PalAppTag } from "./tag.entity";

export const CharacterTypeEnum: { [K in CharacterType]: K } = {
  IP: "IP",
  PRESET: "PRESET",
};

export const GenderEnum: { [K in Gender]: K } = {
  MALE: "MALE",
  FEMALE: "FEMALE",
  UNKNOWN: "UNKNOWN",
};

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

@SortFields(["deviceNum", "displayOrder"])
export class PalAppCharacterDoc {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(CharacterTypeEnum)
  @ApiProperty({
    enum: CharacterTypeEnum,
    enumName: "CharacterType",
  })
  type: CharacterType;

  /**
   * 年龄
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  age?: number;

  /**
   * 动画师
   */
  @IsNotEmpty()
  @ApiProperty({ type: Person })
  animator: Person;

  /**
   * 头像
   */
  @IsNotEmpty()
  @IsString()
  avatar: string;

  /**
   * 主题颜色
   *
   * 格式 #hexstring
   *
   * @example #ffffff
   */
  @IsNotEmpty()
  @IsHexColor()
  bgColor: string;

  /**
   * 设计师
   */
  @IsNotEmpty()
  @Type(() => Person)
  designer: Person;

  /**
   * 角色性别
   */
  @IsOptional()
  @IsEnum(GenderEnum)
  @ApiProperty({
    enum: GenderEnum,
    enumName: "Gender",
  })
  gender?: Gender;

  /**
   * 角色介绍
   */
  @IsNotEmpty()
  @IsString()
  intro: string;

  /**
   * 角色名称
   */
  @IsNotEmpty()
  @IsString()
  name: string;

  /**
   * 肖像图的 URL
   */
  @IsNotEmpty()
  @IsString()
  portraitPhotoUrl: string;

  /**
   * 提示语
   */
  @IsNotEmpty()
  @IsString()
  prompt: string;

  /**
   * 背景故事
   */
  @IsOptional()
  @IsString()
  story?: string;

  /**
   * 标签
   */
  @IsNotEmpty()
  @IsString({ each: true })
  @ApiProperty({ type: [PalAppTag] })
  tags: PalAppTag[];

  /**
   * 声音资源
   */
  @IsOptional()
  @IsMongoId()
  voice?: PalAppVoice;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder?: number;

  /**
   * 系列编码列表
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  series?: number[];

  /**
   * 布局
   */
  @IsOptional()
  @IsString()
  layout?: string;

  /**
   * 年龄 字符串
   */
  @IsOptional()
  @IsString()
  ageString?: string;

  /**
   * 性别 字符串
   */
  @IsOptional()
  @IsString()
  genderString?: string;

  /**
   * 媒体资源
   */
  @IsOptional()
  @ApiProperty({ type: CharacterMediaAssets })
  mediaAssets?: CharacterMediaAssets;
}

export class PalAppCharacter extends IntersectionType(
  PalAppCharacterDoc,
  MongoEntity,
) {
  static transToInstance(character: Character) {
    if (!character) return null;
    const palappCharacter = new PalAppCharacter();
    palappCharacter.age = character.age;
    palappCharacter.ageString = character.ageString;
    palappCharacter.animator = character.animator;
    palappCharacter.avatar = character.avatar;
    palappCharacter.bgColor = character.bgColor;
    palappCharacter.createAt = character.createAt;
    palappCharacter.createBy = character.createBy;
    palappCharacter.designer = character.designer;
    palappCharacter.displayOrder = character.displayOrder;
    palappCharacter.gender = character.gender;
    palappCharacter.genderString = character.genderString;
    palappCharacter.id = character.id;
    palappCharacter.intro = character.intro;
    palappCharacter.name = character.name;
    palappCharacter.portraitPhotoUrl = character.portraitPhotoUrl;
    palappCharacter.prompt = character.prompt;
    palappCharacter.series = character.series;
    palappCharacter.story = character.story;
    palappCharacter.tags = character.tags
      ? character.tags.map((tag) => PalAppTag.transToInstance(tag))
      : [];
    palappCharacter.type = character.type;
    palappCharacter.updateAt = character.updateAt;
    palappCharacter.updateBy = character.updateBy;
    palappCharacter.voice = character.voice
      ? PalAppVoice.transToInstance(character.voice)
      : undefined;
    palappCharacter.layout = character.layout;
    palappCharacter.mediaAssets = character.mediaAssets;
    return removeUndefinedProperties(palappCharacter);
  }
}
