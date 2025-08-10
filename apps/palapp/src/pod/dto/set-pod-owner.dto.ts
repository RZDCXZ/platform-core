import { IsNotEmpty, IsString } from "class-validator";

export class PalAppSetPodOwnerDto {
  /**
   * 新拥有者ID (virtualDeviceId)
   */
  @IsNotEmpty()
  @IsString()
  ownerId!: string;
}
