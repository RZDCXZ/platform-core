import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class GearStateDto {
  /**
   * version, state 字段的结构版本，当前为 1.
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  v: number;

  /**
   * 上报本消息的时间戳，int64 milliseconds since Unix epoch
   */
  @IsOptional()
  @ApiProperty({
    name: 't',
    type: 'number',
    format: 'epoch-millis',
  })
  t?: number;

  /**
   * 状态
   */
  @IsOptional()
  @IsString()
  s?: string;

  /**
   * 设备被设置为此状态的时间戳，int64 milliseconds since Unix epoch，
   */
  @IsOptional()
  @ApiProperty({
    name: 'ut',
    type: 'number',
    format: 'epoch-millis',
  })
  ut?: number;
}
