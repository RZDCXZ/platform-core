import { IsOptional } from 'class-validator';

export class PalAppGearWifiNetwork {
  /**
   * IP
   */
  @IsOptional()
  ip?: string;

  /**
   * gateway
   */
  @IsOptional()
  gateway?: string;

  /**
   * dns
   */
  @IsOptional()
  dns?: string[];

  /**
   * ssid
   */
  @IsOptional()
  ssid?: string;

  /**
   * bssid
   */
  @IsOptional()
  bssid?: string;

  /**
   * security
   */
  @IsOptional()
  security?: string;

  /**
   * rssi
   */
  @IsOptional()
  rssi?: number;

  /**
   * mac
   */
  @IsOptional()
  mac?: string;
}
