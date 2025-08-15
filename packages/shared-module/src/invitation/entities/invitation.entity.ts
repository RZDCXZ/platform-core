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

export enum InvitationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
}

export class InvitationBaseDoc {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  @ApiProperty({ type: String, description: "虚拟设备 ID", required: true })
  virtualDeviceId!: string;

  /**
   * 邀请码
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, description: "邀请码", required: true })
  code!: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(InvitationStatus)
  @ApiProperty({
    enum: InvitationStatus,
    enumName: "InvitationStatus",
  })
  @Prop({ default: InvitationStatus.PENDING })
  status?: InvitationStatus;

  /**
   * 邀请过期时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({ type: Date, description: "邀请过期时间", required: true })
  expireAt!: Date;
}
