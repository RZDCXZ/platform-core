import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDate,
  IsDefined,
  isDefined,
  IsEnum,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  NotEquals,
  ValidateIf,
  ValidateNested,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Gender } from "src/common/person";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { PresetPrompt } from "src/preset-prompt";

export enum FamilyMemberRelationship {
  MOM = "MOM",
  DAD = "DAD",
  GRANDMA = "GRANDMA",
  GRANDPA = "GRANDPA",
  UNCLE = "UNCLE",
  AUNTIE = "AUNTIE",
  SISTER = "SISTER",
  BROTHER = "BROTHER",
  OTHER = "OTHER",
}

/**
 * 家庭成员
 */
@Schema()
export class VdFamilyMemberDoc {
  /**
   * 手机号
   */
  @IsOptional()
  @IsString()
  @Prop()
  phone?: string;

  /**
   * 邮箱
   */
  @IsOptional()
  @IsString()
  @Prop()
  email?: string;

  /**
   * 亲子关系
   */
  @IsOptional()
  @IsEnum(FamilyMemberRelationship)
  @ApiProperty({
    enum: FamilyMemberRelationship,
    enumName: "FamilyMemberRelationship",
  })
  @Prop()
  relationship?: FamilyMemberRelationship;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  uid: string;

  /**
   * 加入时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  joinAt: Date;

  /**
   * 最后访问时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  lastVisitAt: Date;
}

export const VdFamilyMemberSchema = helper(
  SchemaFactory.createForClass(VdFamilyMemberDoc),
);
export class VdFamilyMember extends IntersectionType(
  VdFamilyMemberDoc,
  MongoEntity,
) {}

/**
 * 儿童
 */
@Schema({ _id: false })
export class ChildDoc {
  /**
   * 姓名
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;

  /**
   * 推断年龄
   */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  @Prop()
  calcAge?: number;

  /**
   * 生日
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  @Prop()
  birthday?: Date;

  /**
   * 性别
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
   * 推断性别
   */
  @IsOptional()
  @IsEnum(Gender)
  @ApiProperty({
    enum: Gender,
    enumName: "Gender",
  })
  @Prop()
  calcGender?: Gender;

  /**
   * 亲子关系
   */
  @IsOptional()
  @IsString()
  @Prop()
  relationship?: string;

  /**
   * 头像地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  avatarUrl?: string;
}

export const ChildSchema = SchemaFactory.createForClass(ChildDoc);
export class Child extends ChildDoc {}

/**
 * 数值 多元智能理论（multiple intelligence theory）
 */
@Schema({ _id: false })
export class MITheoryDoc {
  /**
   * 语言智能（Linguistic Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  linguistic: number;

  /**
   * 逻辑-数学智能（Logical-Mathematical Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  logical: number;

  /**
   * 空间智能（Spatial Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  spatial: number;

  /**
   * 身体-动觉智能（Bodily-Kinesthetic Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  kinesthetic: number;

  /**
   * 音乐智能（Musical Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  musical: number;

  /**
   * 人际智能（Interpersonal Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  interpersonal: number;

  /**
   * 内省智能（Intrapersonal Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  introspective: number;

  /**
   * 自然观察智能（Naturalistic Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  naturalistic: number;

  /**
   * 存在智能（Existential Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(1)
  @Prop()
  existential: number;

  @IsOptional()
  @IsString()
  @Prop()
  calculationState?: string;
}

export const MITheorySchema = SchemaFactory.createForClass(MITheoryDoc);
export class MITheory extends MITheoryDoc {}

/**
 * 荣格理论 Jung Theory
 */
@Schema({ _id: false })
export class JungTheoryDoc {
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  extraThinking: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  introThinking: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  extraFeeling: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  introFeeling: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  extraSensing: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  introSensing: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  extraIntuition: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  @Prop()
  introIntuition: number;

  @IsOptional()
  @IsString()
  @Prop()
  calculationState?: string;
}

export const JungTheorySchema = SchemaFactory.createForClass(JungTheoryDoc);
export class JungTheory extends JungTheoryDoc {}

/**
 * 称号
 */
@Schema({ _id: false })
export class EpithetDoc {
  @IsOptional()
  @IsString()
  @Prop()
  title?: string;

  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  @IsOptional()
  @IsString()
  @Prop()
  calculationState?: string;
}

export const EpithetSchema = SchemaFactory.createForClass(EpithetDoc);
export class Epithet extends EpithetDoc {}

/**
 * 隐私设置
 */
@Schema({ _id: false })
export class PrivacySettingsDoc {
  /**
   * 不生产周报
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  notGenerateWeeklyReport?: boolean;

  /**
   * 不长期保存聊天记录
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  notLongTermSaveChatHistory?: boolean;

  /**
   * 不生成称号
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  notGenerateEpithet?: boolean;

  /**
   * 不计算评分
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  notCalculateScores?: boolean;
}
export const PrivacySettingsSchema =
  SchemaFactory.createForClass(PrivacySettingsDoc);
export class PrivacySettings extends PrivacySettingsDoc {}

/**
 * 对话设置
 */
@Schema({ _id: false })
export class ChatSettingsDoc {
  /**
   * ISO639 code
   */
  @IsOptional()
  @IsString()
  @Prop()
  replyLanguage?: string;

  /**
   * 回复速度系数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  replySpeedFactor?: number;

  /**
   * 自动搜索网络
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  automaticSearchInternet?: boolean;

  /**
   * 语音点播音频
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  voicePlayAudio?: boolean;

  /**
   * 语音切换角色
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  voiceSwitchCharacter?: boolean;

  /**
   * 语音点播专辑
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  voicePlayAlbum?: boolean;

  /**
   * 语音切换聊天主题
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  voiceSwitchChatTopic?: boolean;

  /**
   * 语音控制设备
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  voiceControlDevice?: boolean;

  /**
   * 自动修改回复参数
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  autoChangeReplyParams?: boolean;

  /**
   * 自动更新使用者信息
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  autoUpdateSpeakerInfo?: boolean;

  /**
   * 咿呀学语模式
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  babblingMode?: boolean;
}
export const ChatSettingsSchema = SchemaFactory.createForClass(ChatSettingsDoc);
export class ChatSettings extends ChatSettingsDoc {}

@Schema()
export class VirtualDeviceDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({ index: true })
  uid: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
   * 角色头像
   */
  @IsOptional()
  @IsString()
  @Prop()
  avatar?: string;

  /**
   * 绑定物理设备的时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  bindAt?: Date;

  /**
   * 首次绑定物理设备的时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  firstBindAt?: Date;

  /**
   * 解绑物理设备的时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  unbindAt?: Date;

  /**
   * 角色ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  characterId?: string;

  /**
   * 儿童信息
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => Child)
  @Prop({ type: ChildSchema })
  child?: Child;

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
   * 家庭成员
   */
  @NotEquals(null)
  @ValidateIf(isDefined)
  @ValidateNested({ each: true })
  @Type(() => VdFamilyMember)
  @Prop({ type: [VdFamilyMemberSchema] })
  familyMembers?: VdFamilyMember[];

  /**
   * 多元智能理论
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => MITheory)
  @Prop({ type: MITheorySchema })
  miTheory?: MITheory;

  /**
   * 荣格理论
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => JungTheory)
  @Prop({ type: JungTheorySchema })
  jungTheory?: JungTheory;

  /**
   * 称号
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => Epithet)
  @Prop({ type: EpithetSchema })
  epithet?: Epithet;

  /**
   * 名称，这里指角色名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;

  /**
   * 提示语
   */
  @IsMongoId({ each: true })
  @Prop({
    type: [
      {
        type: SchemaTypes.ObjectId,
        ref: PresetPrompt.name,
        autopopulate: true,
      },
    ],
  })
  presetPrompts: PresetPrompt[];

  /**
   * 角色额外提示词
   */
  @IsOptional()
  @IsString()
  @Prop()
  prompt?: string;

  /**
   * 角色背景故事
   */
  @IsOptional()
  @IsString()
  @Prop()
  story?: string;

  /**
   * 角色声音ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  voiceId?: string;

  /**
   * aiot 的 gearId
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  gearId?: string;

  /**
   * 设备sn
   */
  @IsOptional()
  @IsString()
  @Prop()
  deviceSn?: string;

  /**
   * 最后一次使用时间
   */
  @IsOptional()
  @Type(() => Date)
  @Prop()
  @IsDate()
  lastUsedAt?: Date;

  /**
   * 总聊天时长
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  chatMilliSec?: number;

  /**
   * 总聊天次数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  chatCount?: number;

  /**
   * 聊天主题 id
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  chatTopicId?: string;

  /**
   * 对话设置
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => ChatSettings)
  @Prop({ type: ChatSettingsSchema })
  chatSettings?: ChatSettings;

  /**
   * 隐私设置
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PrivacySettings)
  @Prop({ type: PrivacySettingsSchema })
  privacySettings?: PrivacySettings;
}

export const VirtualDeviceSchema = helper(
  SchemaFactory.createForClass(VirtualDeviceDoc),
);
export class VirtualDevice extends IntersectionType(
  VirtualDeviceDoc,
  MongoEntity,
) {}
export type VirtualDeviceDocument = VirtualDevice & Document;

VirtualDeviceSchema.index(
  {
    gearId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      gearId: {
        $exists: true,
        $type: "string",
      },
    },
  },
);

VirtualDeviceSchema.index(
  {
    deviceSn: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      deviceSn: {
        $exists: true,
        $type: "string",
      },
    },
  },
);

// auto populate
VirtualDeviceSchema.plugin(autopopulate);
