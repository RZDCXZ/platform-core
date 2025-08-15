import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { PodMemberDoc as PodMemberBaseDoc } from "@repo/shared-module/pod/entities/pod-member.entity";
import { IsMongoId, IsNotEmpty, IsOptional } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Pod } from "src/pod/entities/pod.entity";
import { VirtualDevice } from "src/virtual-device";

export {
  ApprovalStatus,
  MemberStatus,
  MemberRole,
} from "@repo/shared-module/pod/entities/enums";

@Schema()
export class PodMemberDoc extends PodMemberBaseDoc {
  /**
   * 泡泡屋 Id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({ type: SchemaTypes.ObjectId, ref: Pod.name, autopopulate: true })
  pod!: Pod;

  /**
   * 成员虚拟设备 Id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: VirtualDevice.name,
    autopopulate: true,
  })
  virtualDevice!: VirtualDevice;

  /**
   * 邀请人虚拟设备 Id
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: VirtualDevice.name,
    autopopulate: true,
  })
  inviter?: VirtualDevice;
}

export const PodMemberSchema = helper(
  SchemaFactory.createForClass(PodMemberDoc),
);
export class PodMember extends IntersectionType(PodMemberDoc, MongoEntity) {}
export type PodMemberDocument = PodMember & Document;

// auto populate
PodMemberSchema.plugin(autopopulate);
