import { IsMongoId, IsNotEmpty } from 'class-validator';

export class DeviceLogPayloadVdReportCreated {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  /**
   * 报告 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  reportId: string;
}
