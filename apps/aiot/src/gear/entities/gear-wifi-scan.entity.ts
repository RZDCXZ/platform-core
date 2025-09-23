import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional } from "class-validator";

export class WifiScan {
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

export class GearWifiScan {
  /**
   * list
   */
  @IsOptional()
  @Type(() => WifiScan)
  list?: WifiScan[];

  @IsOptional()
  @ApiProperty({
    name: "update_at",
    type: "number",
    format: "epoch-millis",
  })
  update_at?: number;
}
