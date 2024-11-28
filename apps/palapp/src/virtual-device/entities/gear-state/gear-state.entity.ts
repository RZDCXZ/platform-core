import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString } from 'class-validator';

export class PalAppGearState {
  /**
   * 更新时间: int64 milliseconds since Unix epoch
   */
  @ApiProperty({
    name: 'time',
    type: 'number',
    format: 'epoch-millis',
  })
  @IsOptional()
  @IsInt()
  time?: number;

  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({
    name: 'update_at',
    type: 'number',
    format: 'epoch-millis',
  })
  @IsOptional()
  update_at?: number;
}
