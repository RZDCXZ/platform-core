import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional } from "class-validator";

export class PalAppWifiStore {
  /**
   * ssid
   */
  @IsOptional()
  ssid?: string;

  /**
   * security
   */
  @IsOptional()
  security?: string;

  /**
   * 该 WiFi 的上次连接时间，如果存储后从未连接过（例如通过 Command 设置的），则不上传此字段，或者上传 0
   */
  @IsOptional()
  @ApiProperty({
    name: "last_connect_at",
    type: "number",
    format: "epoch-millis",
  })
  last_connect_at?: number;
}

export class PalAppGearWifiStore {
  /**
   * list
   */
  @IsOptional()
  @Type(() => PalAppWifiStore)
  list?: PalAppWifiStore[];

  @IsOptional()
  @ApiProperty({
    name: "update_at",
    type: "number",
    format: "epoch-millis",
  })
  update_at?: number;
}
