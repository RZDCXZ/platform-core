import { IsDate, IsMongoId, IsNotEmpty, IsString } from 'class-validator';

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
}

export class BindDeviceDto {
  /**
   * gear eid
   */
  @IsNotEmpty()
  @IsString()
  eid: string;
}
