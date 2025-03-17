import { DeviceLogType } from '@haivivi/pal-sdk-ts-fetch';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export const DeviceLogTypeEnum: { [K in DeviceLogType]: K } = {
  VD_BINDING_CHANGED: 'VD_BINDING_CHANGED',
  VD_UPDATED: 'VD_UPDATED',
  VD_INVITATION: 'VD_INVITATION',
  VD_CREATED: 'VD_CREATED',
  VD_DELETED: 'VD_DELETED',
  VD_REPORT_CREATED: 'VD_REPORT_CREATED',
  VD_MIT_UPDATED: 'VD_MIT_UPDATED',
  VD_JT_UPDATED: 'VD_JT_UPDATED',
  VD_EPITHET_UPDATED: 'VD_EPITHET_UPDATED',
  VD_ACHIEVEMENT_UPDATED: 'VD_ACHIEVEMENT_UPDATED',
  AIOT_INPUT_MESSAGE: 'AIOT_INPUT_MESSAGE',
  AITO_OUTPUT_MESSAGE: 'AITO_OUTPUT_MESSAGE',
  AITO_INPUT_COMMAND: 'AITO_INPUT_COMMAND',
  AITO_OUTPUT_COMMAND: 'AITO_OUTPUT_COMMAND',
  USER_POINT_ADDED: 'USER_POINT_ADDED',
  USER_POINT_SUBTRACTED: 'USER_POINT_SUBTRACTED',
};

export class WorkPalDeviceLog {
  /**
   * 创建时间
   */
  @IsOptional()
  @IsDate()
  @ApiProperty({ required: false })
  createAt?: Date;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogTypeEnum)
  @ApiProperty({ enum: DeviceLogTypeEnum, enumName: 'DeviceLogType' })
  type: DeviceLogType;

  /**
   * 日志内容
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  payload?: string;
}
