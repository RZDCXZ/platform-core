import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';

import { GearBattery } from './gear-battery.entity';
import { GearSystemCpu } from './gear-system-cpu.entity';
import { GearSystemDisk } from './gear-system-disk.entity';
import { GearSystemMem } from './gear-system-mem.entity';
import { GearSystemVersion } from './gear-system-version.entity';
import { GearVolume } from './gear-volume.entity ';
import { GearWifiNetwork } from './gear-wifi-network.entity';
import { GearWifiScan } from './gear-wifi-scan.entity';
import { GearWifiStore } from './gear-wifi-store.entity';

export class GearStats {
  /**
   * 更新时间: int64 milliseconds since Unix epoch
   */
  @ApiProperty({
    name: 'time',
    type: 'number',
    format: 'epoch-millis',
  })
  @IsOptional()
  time?: number;

  /**
   * 上次的系统重置时间戳: int64 milliseconds since Unix epoch
   */
  @ApiProperty({
    name: 'last_reset_at',
    type: 'number',
    format: 'epoch-millis',
  })
  @IsOptional()
  last_reset_at?: number;

  /**
   * 音量
   */
  @IsOptional()
  @Type(() => GearVolume)
  volume?: GearVolume;

  /**
   * 电量
   */
  @IsOptional()
  @Type(() => GearBattery)
  battery?: GearBattery;

  /**
   * WIFI
   */
  @IsOptional()
  @Type(() => GearBattery)
  wifi_network?: GearWifiNetwork;

  /**
   * 系统版本
   */
  @IsOptional()
  @Type(() => GearSystemVersion)
  system_version?: GearSystemVersion;

  /**
   * 已存储 WiFi 记录
   */
  @IsOptional()
  @Type(() => GearWifiStore)
  wifi_store?: GearWifiStore;

  /**
   * WiFi 扫描结果
   */
  @IsOptional()
  @Type(() => GearWifiScan)
  wifi_scan?: GearWifiScan;

  /**
   * 系统CPU
   */
  @IsOptional()
  @Type(() => GearSystemCpu)
  system_cpu?: GearSystemCpu;

  /**
   * 系统内存
   */
  @IsOptional()
  @Type(() => GearSystemMem)
  system_mem?: GearSystemMem;

  /**
   * 闪存/硬盘
   */
  @IsOptional()
  @Type(() => GearSystemDisk)
  system_disk?: GearSystemDisk[];
}
