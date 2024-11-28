import { Type } from 'class-transformer';
import { IsMongoId, IsNotEmpty, IsNumber } from 'class-validator';

export class DeviceLogPayloadVdAchievementUpdated {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  /**
   * 新的进度值
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  progressValue: number;
}
