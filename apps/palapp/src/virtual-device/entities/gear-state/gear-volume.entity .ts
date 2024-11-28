import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class PalAppGearVolume {
  /**
   * 音量
   */
  @IsOptional()
  percentage?: number;

  /**
   * 上次修改音量的时间
   */
  @IsOptional()
  @ApiProperty({
    name: 'update_at',
    type: 'number',
    format: 'epoch-millis',
  })
  update_at?: number;
}
