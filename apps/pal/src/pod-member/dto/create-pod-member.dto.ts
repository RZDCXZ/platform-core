import { ApiProperty, PickType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

import { PodMemberDoc } from "../entities/pod-member.entity";

export class CreatePodMemberDto extends PickType(PodMemberDoc, [
  "userStatus",
  "podStatus",
  "alias",
  "createBy",
] as const) {
  /**
   * 泡泡屋 Id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "podId" })
  @ApiProperty({ name: "podId" })
  pod: string;

  /**
   * 成员虚拟设备 Id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "virtualDeviceId" })
  @ApiProperty({ name: "virtualDeviceId" })
  virtualDevice: string;

  /**
   * 邀请人虚拟设备 Id
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "inviterId" })
  @ApiProperty({ name: "inviterId" })
  inviter?: string;
}
