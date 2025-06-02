import {
  Child,
  FamilyMemberRelationship,
  Gender,
  VdFamilyMember,
  VirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";
import { Prop } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/helpers";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDate,
  IsDefined,
  IsEnum,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from "class-validator";

import { ResourceRole } from "src/common/resource-role";
import { IsNonPrimitiveArray } from "src/common/validate";
import { MongoEntity } from "src/mongo";
import { PalAppPresetPrompt } from "src/preset-prompt";

export enum PalAppVdPermissionType {
  READ = "READ",
  WRITE = "WRITE",
  ADMIN = "ADMIN",
}

export const PalAppVdRolePermission = {
  [ResourceRole.OWNER]: [
    PalAppVdPermissionType.READ,
    PalAppVdPermissionType.WRITE,
    PalAppVdPermissionType.ADMIN,
  ],
  [ResourceRole.FAMILY_MEMBER]: [PalAppVdPermissionType.READ],
};

export const FamilyMemberRelationshipEnum: {
  [K in FamilyMemberRelationship]: K;
} = {
  MOM: "MOM",
  DAD: "DAD",
  GRANDMA: "GRANDMA",
  GRANDPA: "GRANDPA",
  UNCLE: "UNCLE",
  AUNTIE: "AUNTIE",
  SISTER: "SISTER",
  BROTHER: "BROTHER",
  OTHER: "OTHER",
};

export const GenderEnum: { [K in Gender]: K } = {
  MALE: "MALE",
  FEMALE: "FEMALE",
  UNKNOWN: "UNKNOWN",
};

/**
 * 家庭成员
 */
export class PalAppVdFamilyMemberDoc {
  /**
   * 手机号
   */
  @IsOptional()
  @IsString()
  phone?: string;

  /**
   * 邮箱
   */
  @IsOptional()
  @IsString()
  email?: string;

  /**
   * 亲子关系
   */
  @IsOptional()
  @IsEnum(FamilyMemberRelationshipEnum)
  @ApiProperty({
    enum: FamilyMemberRelationshipEnum,
    enumName: "FamilyMemberRelationship",
  })
  relationship?: FamilyMemberRelationship;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  uid: string;

  /**
   * 加入时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  joinAt: Date;

  /**
   * 最后访问时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  lastVisitAt: Date;
}

export class PalAppVdFamilyMember extends IntersectionType(
  PalAppVdFamilyMemberDoc,
  MongoEntity,
) {
  static transToInstance(vdFamilyMember: VdFamilyMember) {
    if (!vdFamilyMember) return null;
    const palAppVdFamilyMember = new PalAppVdFamilyMember();
    palAppVdFamilyMember.createAt = vdFamilyMember.createAt;
    palAppVdFamilyMember.createBy = vdFamilyMember.createBy;
    palAppVdFamilyMember.email = vdFamilyMember.email;
    palAppVdFamilyMember.id = vdFamilyMember.id;
    palAppVdFamilyMember.joinAt = vdFamilyMember.joinAt;
    palAppVdFamilyMember.lastVisitAt = vdFamilyMember.lastVisitAt;
    palAppVdFamilyMember.phone = vdFamilyMember.phone;
    palAppVdFamilyMember.relationship = vdFamilyMember.relationship;
    palAppVdFamilyMember.uid = vdFamilyMember.uid;
    palAppVdFamilyMember.updateAt = vdFamilyMember.updateAt;
    palAppVdFamilyMember.updateBy = vdFamilyMember.updateBy;
    return removeUndefinedProperties(palAppVdFamilyMember);
  }
}

/**
 * 儿童
 */
export class PalAppChild {
  /**
   * 姓名
   */
  @IsOptional()
  @IsString()
  name?: string;

  /**
   * 推断年龄
   */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  calcAge?: number;

  /**
   * 生日
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  birthday?: Date;

  /**
   * 性别
   */
  @IsOptional()
  @IsEnum(GenderEnum)
  @ApiProperty({
    enum: GenderEnum,
    enumName: "Gender",
  })
  gender?: Gender;

  /**
   * 推断性别
   */
  @IsOptional()
  @IsEnum(GenderEnum)
  @ApiProperty({
    enum: GenderEnum,
    enumName: "Gender",
  })
  calcGender?: Gender;

  /**
   * 亲子关系
   */
  @IsOptional()
  @IsString()
  relationship?: string;

  /**
   * 头像地址
   */
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  static transToInstance(child: Child) {
    if (!child) return null;
    const palAppChild = new PalAppChild();
    palAppChild.birthday = child.birthday;
    palAppChild.calcAge = child.calcAge;
    palAppChild.calcGender = child.calcGender;
    palAppChild.gender = child.gender;
    palAppChild.name = child.name;
    palAppChild.relationship = child.relationship;
    palAppChild.avatarUrl = child.avatarUrl;
    return removeUndefinedProperties(palAppChild);
  }
}

/**
 * 数值 多元智能理论（multiple intelligence theory）
 */
export class PalAppMITheory {
  /**
   * 语言智能（Linguistic Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  linguistic: number;

  /**
   * 逻辑-数学智能（Logical-Mathematical Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  logical: number;

  /**
   * 空间智能（Spatial Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  spatial: number;

  /**
   * 身体-动觉智能（Bodily-Kinesthetic Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  kinesthetic: number;

  /**
   * 音乐智能（Musical Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  musical: number;

  /**
   * 人际智能（Interpersonal Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  interpersonal: number;

  /**
   * 内省智能（Intrapersonal Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  introspective: number;

  /**
   * 自然观察智能（Naturalistic Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  naturalistic: number;

  /**
   * 存在智能（Existential Intelligence）
   */
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  existential: number;
}

/**
 * 荣格理论 Jung Theory
 */
export class PalAppJungTheory {
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  extraThinking: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  introThinking: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  extraFeeling: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  introFeeling: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  extraSensing: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  introSensing: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  extraIntuition: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  introIntuition: number;
}

/**
 * 称号
 */
export class PalAppEpithet {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

/**
 * 隐私设置
 */
export class PalAppPrivacySettings {
  /**
   * 不生产周报
   */
  @IsOptional()
  @IsBoolean()
  notGenerateWeeklyReport?: boolean;

  /**
   * 不长期保存聊天记录
   */
  @IsOptional()
  @IsBoolean()
  notLongTermSaveChatHistory?: boolean;

  /**
   * 不生成称号
   */
  @IsOptional()
  @IsBoolean()
  notGenerateEpithet?: boolean;

  /**
   * 不计算评分
   */
  @IsOptional()
  @IsBoolean()
  notCalculateScores?: boolean;
}

/**
 * 对话设置
 */

export class PalAppChatSettings {
  /**
   * ISO639 code
   */
  @IsOptional()
  @IsString()
  replyLanguage?: string;

  /**
   * 回复速度系数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  replySpeedFactor?: number;

  /**
   * 自动搜索网络
   */
  @IsOptional()
  @IsBoolean()
  automaticSearchInternet?: boolean;

  /**
   * 语音点播音频
   */
  @IsOptional()
  @IsBoolean()
  voicePlayAudio?: boolean;

  /**
   * 语音切换角色
   */
  @IsOptional()
  @IsBoolean()
  voiceSwitchCharacter?: boolean;

  /**
   * 语音点播专辑
   */
  @IsOptional()
  @IsBoolean()
  voicePlayAlbum?: boolean;

  /**
   * 语音切换聊天主题
   */
  @IsOptional()
  @IsBoolean()
  voiceSwitchChatTopic?: boolean;

  /**
   * 语音控制设备
   */
  @IsOptional()
  @IsBoolean()
  voiceControlDevice?: boolean;

  /**
   * 自动修改回复参数
   */
  @IsOptional()
  @IsBoolean()
  autoChangeReplyParams?: boolean;

  /**
   * 自动更新使用者信息
   */
  @IsOptional()
  @IsBoolean()
  autoUpdateSpeakerInfo?: boolean;

  /**
   * 咿呀学语模式
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  babblingMode?: boolean;
}

export class PalAppVirtualDeviceDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  uid: string;

  /**
   * 角色头像
   */
  @IsOptional()
  @IsString()
  avatar?: string;

  /**
   * 绑定物理设备的时间
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  bindAt?: Date;

  /**
   * 首次绑定物理设备的时间
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  firstBindAt?: Date;

  /**
   * 解绑物理设备的时间
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  unbindAt?: Date;

  /**
   * 角色ID
   */
  @IsOptional()
  @IsMongoId()
  characterId?: string;

  /**
   * 聊天主题ID
   */
  @IsOptional()
  @IsMongoId()
  chatTopicId?: string;

  /**
   * 儿童信息
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PalAppChild)
  child?: PalAppChild;

  /**
   * 角色性别
   */
  @IsOptional()
  @IsEnum(GenderEnum)
  @ApiProperty({
    enum: GenderEnum,
    enumName: "Gender",
  })
  @Prop()
  gender?: Gender;

  /**
   * 家庭成员
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested({ each: true })
  @IsNonPrimitiveArray()
  @Type(() => PalAppVdFamilyMember)
  familyMembers?: PalAppVdFamilyMember[];

  /**
   * 多元智能理论
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PalAppMITheory)
  miTheory?: PalAppMITheory;

  /**
   * 荣格理论
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PalAppJungTheory)
  jungTheory?: PalAppJungTheory;

  /**
   * 称号
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PalAppEpithet)
  epithet?: PalAppEpithet;

  /**
   * 名称，这里指角色名称
   */
  @IsOptional()
  @IsString()
  name?: string;

  /**
   * 提示语
   */
  @IsMongoId({ each: true })
  presetPrompts: PalAppPresetPrompt[];

  /**
   * 角色额外提示词
   */
  @IsOptional()
  @IsString()
  prompt?: string;

  /**
   * 角色背景故事
   */
  @IsOptional()
  @IsString()
  story?: string;

  /**
   * 角色声音ID
   */
  @IsOptional()
  @IsMongoId()
  voiceId?: string;

  /**
   * 设备ID
   */
  @IsOptional()
  @IsMongoId()
  gearId?: string;

  /**
   * 设备sn
   */
  @IsOptional()
  @IsString()
  deviceSn?: string;

  /**
   * 最后一次使用时间
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  lastUsedAt?: Date;

  /**
   * 用户权限
   */
  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({
    enum: PalAppVdPermissionType,
    enumName: "PalAppVdPermissionType",
    isArray: true,
  })
  permissions?: string[];

  /**
   * 总聊天时长
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  chatMilliSec?: number;

  /**
   * 总聊天次数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  chatCount?: number;

  /**
   * 对话设置
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PalAppChatSettings)
  chatSettings?: PalAppChatSettings;

  /**
   * 隐私设置
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PalAppPrivacySettings)
  privacySettings?: PalAppPrivacySettings;
}

export class PalAppVirtualDevice extends IntersectionType(
  PalAppVirtualDeviceDoc,
  MongoEntity,
) {
  static transToInstance(vd: VirtualDevice) {
    if (!vd) return null;
    const palappVD = new PalAppVirtualDevice();
    palappVD.avatar = vd.avatar;
    palappVD.bindAt = vd.bindAt;
    palappVD.firstBindAt = vd.firstBindAt;
    palappVD.unbindAt = vd.unbindAt;
    palappVD.characterId = vd.characterId;
    palappVD.chatTopicId = vd.chatTopicId;
    palappVD.chatCount = vd.chatCount;
    palappVD.chatMilliSec = vd.chatMilliSec;
    palappVD.child = vd.child
      ? PalAppChild.transToInstance(vd.child)
      : undefined;
    palappVD.createAt = vd.createAt;
    palappVD.createBy = vd.createBy;
    palappVD.deviceSn = vd.deviceSn;
    palappVD.familyMembers = vd.familyMembers
      ? vd.familyMembers.map((member) =>
          PalAppVdFamilyMember.transToInstance(member),
        )
      : undefined;
    palappVD.gearId = vd.gearId;
    palappVD.gender = vd.gender;
    palappVD.id = vd.id;
    palappVD.lastUsedAt = vd.lastUsedAt;
    if (vd.miTheory) {
      palappVD.miTheory = {
        linguistic: vd.miTheory.linguistic,
        logical: vd.miTheory.logical,
        spatial: vd.miTheory.spatial,
        kinesthetic: vd.miTheory.kinesthetic,
        musical: vd.miTheory.musical,
        interpersonal: vd.miTheory.interpersonal,
        introspective: vd.miTheory.introspective,
        naturalistic: vd.miTheory.naturalistic,
        existential: vd.miTheory.existential,
      };
    }
    if (vd.jungTheory) {
      palappVD.jungTheory = {
        extraThinking: vd.jungTheory.extraThinking,
        introThinking: vd.jungTheory.introThinking,
        extraFeeling: vd.jungTheory.extraFeeling,
        introFeeling: vd.jungTheory.introFeeling,
        extraSensing: vd.jungTheory.extraSensing,
        introSensing: vd.jungTheory.introSensing,
        extraIntuition: vd.jungTheory.extraIntuition,
        introIntuition: vd.jungTheory.introIntuition,
      };
    }
    if (vd.epithet) {
      palappVD.epithet = {
        title: vd.epithet.title,
        description: vd.epithet.description,
      };
    }
    palappVD.name = vd.name;
    palappVD.presetPrompts = vd.presetPrompts
      ? vd.presetPrompts.map((presetPrompt) =>
          PalAppPresetPrompt.transToInstance(presetPrompt),
        )
      : undefined;
    palappVD.prompt = vd.prompt;
    palappVD.story = vd.story;
    palappVD.uid = vd.uid;
    palappVD.updateAt = vd.updateAt;
    palappVD.updateBy = vd.updateBy;
    palappVD.voiceId = vd.voiceId;
    if (vd.chatSettings) {
      palappVD.chatSettings = {
        replyLanguage: vd.chatSettings.replyLanguage,
        replySpeedFactor: vd.chatSettings.replySpeedFactor,
        automaticSearchInternet: vd.chatSettings.automaticSearchInternet,
        voicePlayAudio: vd.chatSettings.voicePlayAudio,
        voiceSwitchCharacter: vd.chatSettings.voiceSwitchCharacter,
        voicePlayAlbum: vd.chatSettings.voicePlayAlbum,
        voiceSwitchChatTopic: vd.chatSettings.voiceSwitchChatTopic,
        voiceControlDevice: vd.chatSettings.voiceControlDevice,
        autoChangeReplyParams: vd.chatSettings.autoChangeReplyParams,
        autoUpdateSpeakerInfo: vd.chatSettings.autoUpdateSpeakerInfo,
        babblingMode: vd.chatSettings.babblingMode,
      };
    }
    if (vd.privacySettings) {
      palappVD.privacySettings = {
        notGenerateWeeklyReport: vd.privacySettings.notGenerateWeeklyReport,
        notLongTermSaveChatHistory:
          vd.privacySettings.notLongTermSaveChatHistory,
        notGenerateEpithet: vd.privacySettings.notGenerateEpithet,
        notCalculateScores: vd.privacySettings.notCalculateScores,
      };
    }
    return removeUndefinedProperties(palappVD);
  }
}
