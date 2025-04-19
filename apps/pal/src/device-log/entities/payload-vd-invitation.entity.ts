import { IsMongoId, IsNotEmpty, IsObject, IsOptional } from "class-validator";

export enum VdInvitationType {
  /**
   * 新邀请
   */
  NEW = "NEW",
  /**
   * 邀请取消或删除家庭成员
   */
  CANCEL = "CANCEL",
  /**
   * 家庭成员接受邀请
   */
  ACCEPT = "ACCEPT",

  /**
   * 拒绝邀请
   */
  REJECT = "REJECT",
}

export class DeviceLogPayloadVdInvitation {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  /**
   * 家庭成员ID
   */
  @IsOptional()
  @IsMongoId()
  familyMemberId?: string;

  /**
   * 邀请id
   */
  @IsNotEmpty()
  @IsMongoId()
  invitationId: string;
  /**
   * 更新后的快照
   */
  @IsNotEmpty()
  @IsObject()
  type: VdInvitationType;
}
