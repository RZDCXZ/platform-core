import { Prop } from "@nestjs/mongoose";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { InvitationStatus } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, OmitType } from "@nestjs/swagger";
import {
  InvitationBaseDoc,
  InvitationStatus as InvitationStatusEnum,
} from "@repo/shared-module/invitation/entities/invitation.entity";

export { InvitationStatusEnum };

export class PalAppInvitationDoc extends OmitType(InvitationBaseDoc, [
  "status",
] as const) {
  /**
   * id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  id: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(InvitationStatusEnum)
  @ApiProperty({
    enum: InvitationStatusEnum,
    enumName: "InvitationStatus",
  })
  status?: InvitationStatus;

  /**
   * 虚拟设备的头像
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  vdAvatar: string;

  /**
   * 儿童姓名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  vdChildName: string;

  /**
   * 玩具名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  vdName: string;

  /**
   * 邀请人姓名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  creatorName: string;
}

export class PalAppInvitation extends PalAppInvitationDoc {}
