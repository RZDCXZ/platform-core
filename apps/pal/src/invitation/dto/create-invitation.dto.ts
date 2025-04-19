import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { InvitationDoc } from "../entities/invitation.entity";

export class CreateInvitationDto extends OmitType(InvitationDoc, [
  "status",
  "code",
  "expireAt",
  "createBy",
  "creatorScope",
] as const) {
  /**
   * 邀请人ID
   */
  @IsOptional()
  @IsMongoId()
  createBy?: string;
}
