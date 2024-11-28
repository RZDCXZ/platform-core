import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';

export class PalAppWifiScan {
  /**
   * ssid
   */
  @IsOptional()
  ssid?: string;

  /**
   * rssi
   */
  @IsOptional()
  rssi?: number;

  /**
   * security
   */
  @IsOptional()
  security?: string;

  /**
   * bssid
   */
  @IsOptional()
  bssid?: string;
}

export class PalAppGearWifiScan {
  /**
   * list
   */
  @IsOptional()
  @Type(() => PalAppWifiScan)
  list?: PalAppWifiScan[];

  @IsOptional()
  @ApiProperty({
    name: 'update_at',
    type: 'number',
    format: 'epoch-millis',
  })
  update_at?: number;
}
