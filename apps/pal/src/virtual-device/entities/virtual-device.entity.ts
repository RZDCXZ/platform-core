import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { ChatSettingsDoc } from "@repo/shared-module/virtual-device/entities/chat-settings.entity";
import { ChildDoc } from "@repo/shared-module/virtual-device/entities/child.entity";
import { FamilyMemberRelationship } from "@repo/shared-module/virtual-device/entities/enums";
import { EpithetDoc } from "@repo/shared-module/virtual-device/entities/epithet.entity";
import { JungTheoryDoc } from "@repo/shared-module/virtual-device/entities/jung-theory.entity";
import { MITheoryDoc } from "@repo/shared-module/virtual-device/entities/mi-theory.entity";
import { PlaybackSettingsDoc } from "@repo/shared-module/virtual-device/entities/playback-settings.entity";
import { PrivacySettingsDoc } from "@repo/shared-module/virtual-device/entities/privacy-settings.entity";
import { VdFamilyMemberDoc } from "@repo/shared-module/virtual-device/entities/vd-family-member.entity";
import { VirtualDeviceBaseDoc } from "@repo/shared-module/virtual-device/entities/virtual-device.entity";
import { Type } from "class-transformer";
import {
  isDefined,
  IsDefined,
  IsMongoId,
  IsOptional,
  NotEquals,
  ValidateIf,
  ValidateNested,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { PresetPrompt } from "src/preset-prompt";

export {
  ChatSettingsDoc,
  ChildDoc,
  EpithetDoc,
  FamilyMemberRelationship,
  JungTheoryDoc,
  MITheoryDoc,
  PlaybackSettingsDoc,
  PrivacySettingsDoc,
  VdFamilyMemberDoc,
  VirtualDeviceBaseDoc,
};

export const VdFamilyMemberSchema = helper(
  SchemaFactory.createForClass(VdFamilyMemberDoc),
);
export class VdFamilyMember extends IntersectionType(
  VdFamilyMemberDoc,
  MongoEntity,
) {}

export const ChildSchema = SchemaFactory.createForClass(ChildDoc);
export class Child extends ChildDoc {}

export const MITheorySchema = SchemaFactory.createForClass(MITheoryDoc);
export class MITheory extends MITheoryDoc {}

export const JungTheorySchema = SchemaFactory.createForClass(JungTheoryDoc);
export class JungTheory extends JungTheoryDoc {}

export const EpithetSchema = SchemaFactory.createForClass(EpithetDoc);
export class Epithet extends EpithetDoc {}

export const PrivacySettingsSchema =
  SchemaFactory.createForClass(PrivacySettingsDoc);
export class PrivacySettings extends PrivacySettingsDoc {}

export const ChatSettingsSchema = SchemaFactory.createForClass(ChatSettingsDoc);
export class ChatSettings extends ChatSettingsDoc {}

export const PlaybackSettingsSchema =
  SchemaFactory.createForClass(PlaybackSettingsDoc);
export class PlaybackSettings extends PlaybackSettingsDoc {}

@Schema()
export class VirtualDeviceDoc extends VirtualDeviceBaseDoc {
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

  /**
   * 播放设置
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested()
  @Type(() => PlaybackSettings)
  @Prop({ type: PlaybackSettingsSchema })
  playbackSettings?: PlaybackSettings;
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
