import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional } from "class-validator";

import { PalAppGearBattery } from "./gear-battery.entity";
import { PalAppGearSystemCpu } from "./gear-system-cpu.entity";
import { PalAppGearSystemDisk } from "./gear-system-disk.entity";
import { PalAppGearSystemMem } from "./gear-system-mem.entity";
import { PalAppGearSystemVersion } from "./gear-system-version.entity";
import { PalAppGearVolume } from "./gear-volume.entity ";
import { PalAppGearWifiNetwork } from "./gear-wifi-network.entity";
import { PalAppGearWifiScan } from "./gear-wifi-scan.entity";
import { PalAppGearWifiStore } from "./gear-wifi-store.entity";

export class PalAppGearStats {
  /**
   * 更新时间: int64 milliseconds since Unix epoch
   */
  @ApiProperty({
    name: "time",
    type: "number",
    format: "epoch-millis",
  })
  @IsOptional()
  time?: number;

  /**
   * 上次的系统重置时间戳: int64 milliseconds since Unix epoch
   */
  @ApiProperty({
    name: "last_reset_at",
    type: "number",
    format: "epoch-millis",
  })
  @IsOptional()
  last_reset_at?: number;

  /**
   * 音量
   */
  @IsOptional()
  @Type(() => PalAppGearVolume)
  volume?: PalAppGearVolume;

  /**
   * 电量
   */
  @IsOptional()
  @Type(() => PalAppGearBattery)
  battery?: PalAppGearBattery;

  /**
   * WIFI
   */
  @IsOptional()
  @Type(() => PalAppGearBattery)
  wifi_network?: PalAppGearWifiNetwork;

  /**
   * 系统版本
   */
  @IsOptional()
  @Type(() => PalAppGearSystemVersion)
  system_version?: PalAppGearSystemVersion;

  /**
   * 已存储 WiFi 记录
   */
  @IsOptional()
  @Type(() => PalAppGearWifiStore)
  wifi_store?: PalAppGearWifiStore;

  /**
   * WiFi 扫描结果
   */
  @IsOptional()
  @Type(() => PalAppGearWifiScan)
  wifi_scan?: PalAppGearWifiScan;

  /**
   * 系统CPU
   */
  @IsOptional()
  @Type(() => PalAppGearSystemCpu)
  system_cpu?: PalAppGearSystemCpu;

  /**
   * 系统内存
   */
  @IsOptional()
  @Type(() => PalAppGearSystemMem)
  system_mem?: PalAppGearSystemMem;

  /**
   * 闪存/硬盘
   */
  @IsOptional()
  @Type(() => PalAppGearSystemDisk)
  system_disk?: PalAppGearSystemDisk[];
}
