import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { InvitationBaseDoc } from "@repo/shared-module/invitation/entities/invitation.entity";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export { InvitationStatus } from "@repo/shared-module/invitation/entities/invitation.entity";
@Schema()
export class InvitationDoc extends InvitationBaseDoc {
  /**
   * 邀请人ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  createBy: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  creatorScope?: string;
}

export const InvitationSchema = helper(
  SchemaFactory.createForClass(InvitationDoc),
);
export class Invitation extends IntersectionType(InvitationDoc, MongoEntity) {}
export type InvitationDocument = InvitationDoc & Document;
