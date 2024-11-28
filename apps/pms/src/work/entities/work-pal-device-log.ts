import { DeviceLogType, DeviceLogTypeType } from '@haivivi/pal-sdk-ts';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class WorkPalDeviceLog {
  /**
   * 创建时间
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  createAt?: string;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogType)
  @ApiProperty({ enum: DeviceLogType, enumName: 'DeviceLogType' })
  type: DeviceLogTypeType;

  /**
   * 日志内容
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  payload?: string;
}
