import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

export class BindVirtualDeviceDto {
  /**
   * gear id
   */
  @IsNotEmpty()
  @IsMongoId()
  gearId: string;

  /**
   * 设备sn
   */
  @IsNotEmpty()
  @IsString()
  deviceSn: string;

  /**
   * 绑定时间
   */
  @IsNotEmpty()
  @IsDate()
  bindAt: Date;

  /**
   * 首次绑定时间
   */
  @IsOptional()
  @IsDate()
  firstBindAt?: Date;
}

export class BindDeviceDto {
  /**
   * gear eid
   */
  @IsNotEmpty()
  @IsString()
  eid: string;
}
