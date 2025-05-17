import { InvitationStatus } from "@haivivi/pal-sdk-ts-fetch";
import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

export const InvitationStatusEnum: { [K in InvitationStatus]: K } = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
};

export class PalAppInvitationDoc {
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
   * 邀请码
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  code: string;

  /**
   * 邀请过期时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  expireAt: Date;

  /**
   * 虚拟设备的id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  virtualDeviceId: string;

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
