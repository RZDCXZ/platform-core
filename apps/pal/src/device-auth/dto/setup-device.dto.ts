import { IsMongoId, IsNotEmpty, IsString } from "class-validator";

export class SetupDeviceDto {
  /**
   * 虚拟设备 id
   */
  @IsNotEmpty()
  @IsMongoId()
  vid: string;

  /**
   * 设备 eid
   */
  @IsNotEmpty()
  @IsString()
  eid: string;
}
