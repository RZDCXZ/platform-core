import {
  ChatSettings as ChatSettingsType,
  Child as ChildType,
  Epithet as EpithetType,
  FamilyMemberRelationship as FamilyMemberRelationshipType,
  Gender as GenderType,
  JungTheory as JungTheoryType,
  MITheory as MITheoryType,
  PlaybackSettings as PlaybackSettingsType,
  PrivacySettings as PrivacySettingsType,
  VdFamilyMember as VdFamilyMemberType,
  VirtualDevice as VirtualDeviceType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { Gender as GenderEnum } from "@repo/shared-module/common/entities/enums";
import { IsNonPrimitiveArray } from "@repo/shared-module/common/validate";
import { ChatSettingsDoc } from "@repo/shared-module/virtual-device/entities/chat-settings.entity";
import { ChildDoc } from "@repo/shared-module/virtual-device/entities/child.entity";
import { FamilyMemberRelationship as FamilyMemberRelationshipEnum } from "@repo/shared-module/virtual-device/entities/enums";
import { EpithetDoc } from "@repo/shared-module/virtual-device/entities/epithet.entity";
import { JungTheoryDoc } from "@repo/shared-module/virtual-device/entities/jung-theory.entity";
import { MITheoryDoc } from "@repo/shared-module/virtual-device/entities/mi-theory.entity";
import { PlaybackSettingsDoc } from "@repo/shared-module/virtual-device/entities/playback-settings.entity";
import { PrivacySettingsDoc } from "@repo/shared-module/virtual-device/entities/privacy-settings.entity";
import { VdFamilyMemberDoc as PalAppVdFamilyMemberDoc } from "@repo/shared-module/virtual-device/entities/vd-family-member.entity";
import { VirtualDeviceBaseDoc } from "@repo/shared-module/virtual-device/entities/virtual-device.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsDefined,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

import { ResourceRole } from "src/common/resource-role";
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

export { FamilyMemberRelationshipEnum, GenderEnum };

export { PalAppVdFamilyMemberDoc };

export class PalAppVdFamilyMember extends IntersectionType(
  OmitType(PalAppVdFamilyMemberDoc, ["relationship"] as const),
  MongoEntity,
) {
  /**
   * 亲子关系
   */
  @IsOptional()
  @IsEnum(FamilyMemberRelationshipEnum)
  @ApiProperty({
    enum: FamilyMemberRelationshipEnum,
    enumName: "FamilyMemberRelationship",
    required: false,
  })
  relationship?: FamilyMemberRelationshipType;

  static transToInstance(vdFamilyMember: VdFamilyMemberType) {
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

export class PalAppChild extends OmitType(ChildDoc, [
  "gender",
  "calcGender",
] as const) {
  /**
   * 性别
   */
  @IsOptional()
  @IsEnum(GenderEnum)
  @ApiProperty({
    enum: GenderEnum,
    enumName: "Gender",
    required: false,
  })
  gender?: GenderType;

  /**
   * 推断性别
   */
  @IsOptional()
  @IsEnum(GenderEnum)
  @ApiProperty({
    enum: GenderEnum,
    enumName: "Gender",
    required: false,
  })
  calcGender?: GenderType;

  static transToInstance(child: ChildType) {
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

export class PalAppMITheory extends MITheoryDoc {
  static transToInstance(miTheory: MITheoryType) {
    if (!miTheory) return null;
    const palAppMITheory = new PalAppMITheory();
    palAppMITheory.linguistic = miTheory.linguistic;
    palAppMITheory.logical = miTheory.logical;
    palAppMITheory.spatial = miTheory.spatial;
    palAppMITheory.kinesthetic = miTheory.kinesthetic;
    palAppMITheory.musical = miTheory.musical;
    palAppMITheory.interpersonal = miTheory.interpersonal;
    palAppMITheory.introspective = miTheory.introspective;
    palAppMITheory.naturalistic = miTheory.naturalistic;
    palAppMITheory.existential = miTheory.existential;
    palAppMITheory.calculationState = miTheory.calculationState;
    return removeUndefinedProperties(palAppMITheory);
  }
}

export class PalAppJungTheory extends JungTheoryDoc {
  static transToInstance(jungTheory: JungTheoryType) {
    if (!jungTheory) return null;
    const palAppJungTheory = new PalAppJungTheory();
    palAppJungTheory.extraThinking = jungTheory.extraThinking;
    palAppJungTheory.introThinking = jungTheory.introThinking;
    palAppJungTheory.extraFeeling = jungTheory.extraFeeling;
    palAppJungTheory.introFeeling = jungTheory.introFeeling;
    palAppJungTheory.extraSensing = jungTheory.extraSensing;
    palAppJungTheory.introSensing = jungTheory.introSensing;
    palAppJungTheory.extraIntuition = jungTheory.extraIntuition;
    palAppJungTheory.introIntuition = jungTheory.introIntuition;
    palAppJungTheory.calculationState = jungTheory.calculationState;
    return removeUndefinedProperties(palAppJungTheory);
  }
}

export class PalAppEpithet extends EpithetDoc {
  static transToInstance(epithet: EpithetType) {
    if (!epithet) return null;
    const palAppEpithet = new PalAppEpithet();
    palAppEpithet.title = epithet.title;
    palAppEpithet.description = epithet.description;
    palAppEpithet.calculationState = epithet.calculationState;
    return removeUndefinedProperties(palAppEpithet);
  }
}

export class PalAppPrivacySettings extends PrivacySettingsDoc {
  static transToInstance(privacySettings: PrivacySettingsType) {
    if (!privacySettings) return null;
    const palAppPrivacySettings = new PalAppPrivacySettings();
    palAppPrivacySettings.notGenerateEpithet =
      privacySettings.notGenerateEpithet;
    palAppPrivacySettings.notGenerateWeeklyReport =
      privacySettings.notGenerateWeeklyReport;
    palAppPrivacySettings.notCalculateScores =
      privacySettings.notCalculateScores;
    palAppPrivacySettings.notLongTermSaveChatHistory =
      privacySettings.notLongTermSaveChatHistory;
    return removeUndefinedProperties(palAppPrivacySettings);
  }
}

export class PalAppChatSettings extends ChatSettingsDoc {
  static transToInstance(chatSettings: ChatSettingsType) {
    if (!chatSettings) return null;
    const palAppChatSettings = new PalAppChatSettings();
    palAppChatSettings.replyLanguage = chatSettings.replyLanguage;
    palAppChatSettings.replySpeedFactor = chatSettings.replySpeedFactor;
    palAppChatSettings.automaticSearchInternet =
      chatSettings.automaticSearchInternet;
    palAppChatSettings.voicePlayAudio = chatSettings.voicePlayAudio;
    palAppChatSettings.voiceSwitchCharacter = chatSettings.voiceSwitchCharacter;
    palAppChatSettings.voicePlayAlbum = chatSettings.voicePlayAlbum;
    palAppChatSettings.voiceSwitchChatTopic = chatSettings.voiceSwitchChatTopic;
    palAppChatSettings.voiceControlDevice = chatSettings.voiceControlDevice;
    palAppChatSettings.autoChangeReplyParams =
      chatSettings.autoChangeReplyParams;
    palAppChatSettings.autoUpdateSpeakerInfo =
      chatSettings.autoUpdateSpeakerInfo;
    palAppChatSettings.babblingMode = chatSettings.babblingMode;
    palAppChatSettings.useDoubaoRealtime = chatSettings.useDoubaoRealtime;
    palAppChatSettings.customWakeUpWords = chatSettings.customWakeUpWords;
    palAppChatSettings.customSleepWords = chatSettings.customSleepWords;
    palAppChatSettings.shakeSensitivityLevel =
      chatSettings.shakeSensitivityLevel;
    return removeUndefinedProperties(palAppChatSettings);
  }
}

export class PalAppPlaybackSettings extends PlaybackSettingsDoc {
  static transToInstance(playbackSettings: PlaybackSettingsType) {
    const palAppPlaybackSettings = new PalAppPlaybackSettings();
    palAppPlaybackSettings.stopPlayDeadline = playbackSettings.stopPlayDeadline;
    return removeUndefinedProperties(palAppPlaybackSettings);
  }
}

export class PalAppVirtualDeviceDoc extends OmitType(VirtualDeviceBaseDoc, [
  "gender",
  "userScope",
] as const) {
  /**
   * 角色性别
   */
  @IsOptional()
  @IsEnum(GenderEnum)
  @ApiProperty({
    enum: GenderEnum,
    enumName: "Gender",
    required: false,
  })
  gender?: GenderType;

  /**
   * 儿童信息
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PalAppChild)
  child?: PalAppChild;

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
   * 提示语
   */
  @IsMongoId({ each: true })
  presetPrompts: PalAppPresetPrompt[];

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

  /**
   * 播放设置
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PalAppPlaybackSettings)
  playbackSettings?: PalAppPlaybackSettings;
}

export class PalAppVirtualDevice extends IntersectionType(
  PalAppVirtualDeviceDoc,
  MongoEntity,
) {
  static transToInstance(vd: VirtualDeviceType) {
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
    palappVD.digitalId = vd.digitalId;
    palappVD.familyMembers = vd.familyMembers
      ? vd.familyMembers.map((member) =>
          PalAppVdFamilyMember.transToInstance(member),
        )
      : undefined;
    palappVD.gearId = vd.gearId;
    palappVD.gender = vd.gender;
    palappVD.id = vd.id;
    palappVD.lastUsedAt = vd.lastUsedAt;
    palappVD.name = vd.name;
    palappVD.prompt = vd.prompt;
    palappVD.story = vd.story;
    palappVD.uid = vd.uid;
    palappVD.updateAt = vd.updateAt;
    palappVD.updateBy = vd.updateBy;
    palappVD.voiceId = vd.voiceId;
    palappVD.miTheory = vd.miTheory
      ? PalAppMITheory.transToInstance(vd.miTheory)
      : undefined;
    palappVD.jungTheory = vd.jungTheory
      ? PalAppJungTheory.transToInstance(vd.jungTheory)
      : undefined;
    palappVD.epithet = vd.epithet
      ? PalAppEpithet.transToInstance(vd.epithet)
      : undefined;
    palappVD.presetPrompts = vd.presetPrompts
      ? vd.presetPrompts.map((presetPrompt) =>
          PalAppPresetPrompt.transToInstance(presetPrompt),
        )
      : undefined;
    palappVD.chatSettings = vd.chatSettings
      ? PalAppChatSettings.transToInstance(vd.chatSettings)
      : undefined;
    palappVD.privacySettings = vd.privacySettings
      ? PalAppPrivacySettings.transToInstance(vd.privacySettings)
      : undefined;
    palappVD.podId = vd.podId ?? null;
    palappVD.podcastId = vd.podcastId ?? null;
    palappVD.playlistId = vd.playlistId ?? null;
    palappVD.playbackSettings = vd.playbackSettings
      ? PalAppPlaybackSettings.transToInstance(vd.playbackSettings)
      : undefined;
    return removeUndefinedProperties(palappVD);
  }
}
