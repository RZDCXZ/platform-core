import { Character, CharacterType, Gender } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { CharacterMediaAssets } from "@repo/shared-module/character/entities/character-media-assets.entity";
import { CharacterBaseDoc } from "@repo/shared-module/character/entities/character.entity";
import { CharacterType as CharacterTypeEnum } from "@repo/shared-module/character/entities/enums";
import { Gender as GenderEnum } from "@repo/shared-module/common/entities/enums";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { MongoEntity } from "src/mongo";
import { PalAppVoice } from "src/voice";

import { PalAppTag } from "./tag.entity";

export { CharacterTypeEnum, GenderEnum, CharacterMediaAssets };
export class Person {
  /**
   * 姓名
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    description: "姓名",
    required: true,
  })
  name!: string;

  /**
   * 头像
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    description: "头像",
    required: true,
  })
  avatar!: string;
}
export class PalAppCharacterDoc extends OmitType(CharacterBaseDoc, [
  "parameter",
  "deviceNum",
  "triggerCount",
  "figurineCount",
  "keywords",
  "gender",
  "type",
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
  @IsNotEmpty()
  @ApiProperty({
    type: Person,
    description: "动画师",
    required: true,
  })
  animator!: Person;
  /**
   * 头像
   */
  @IsNotEmpty()
  @IsString()
  avatar!: string;
  /**
   * 主题颜色
   */
  @IsNotEmpty()
  @IsString()
  bgColor!: string;
  /**
   * 设计师
   */
  @IsNotEmpty()
  @ApiProperty({
    type: Person,
    description: "设计师",
    required: true,
  })
  designer!: Person;
  /**
   * 角色介绍
   */
  @IsNotEmpty()
  @IsString()
  intro!: string;
  /**
   * 肖像图的 URL
   */
  @IsNotEmpty()
  @IsString()
  portraitPhotoUrl!: string;
  /**
   * 提示语
   */
  @IsNotEmpty()
  @IsString()
  prompt!: string;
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

  /**
   * 备用声音资源
   */
  @IsOptional()
  @IsMongoId()
  voiceBackup?: PalAppVoice;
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
    palappCharacter.animator = character.animator
      ? {
          name: character.animator.name,
          avatar: character.animator.avatar,
        }
      : undefined;
    palappCharacter.avatar = character.avatar;
    palappCharacter.bgColor = character.bgColor;
    palappCharacter.createAt = character.createAt;
    palappCharacter.createBy = character.createBy;
    palappCharacter.designer = character.designer
      ? {
          name: character.designer.name,
          avatar: character.designer.avatar,
        }
      : undefined;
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
    palappCharacter.voiceBackup = character.voiceBackup
      ? PalAppVoice.transToInstance(character.voiceBackup)
      : undefined;
    palappCharacter.layout = character.layout;
    palappCharacter.mediaAssets = character.mediaAssets;
    palappCharacter.characterPrompts = character.characterPrompts;
    return removeUndefinedProperties(palappCharacter);
  }
}
