import { IsNotEmpty, IsString } from "class-validator";

export class PalAppInvitePodDto {
  /**
   * 虚拟设备的 digitalId
   */
  @IsNotEmpty()
  @IsString()
  digitalId!: string;
}
