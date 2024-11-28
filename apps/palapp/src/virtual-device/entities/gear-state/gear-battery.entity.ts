import { IsOptional } from 'class-validator';

export class PalAppGearBattery {
  /**
   * 当前的百分比
   */
  @IsOptional()
  percentage?: number;

  /**
   * 是否在充电
   */
  @IsOptional()
  is_charging?: boolean;

  /**
   * 电压(毫伏)
   */
  @IsOptional()
  voltage?: number;

  /**
   * 摄氏度
   */
  @IsOptional()
  temperature?: number;

  /**
   * 电池原始容量 mAh
   */
  @IsOptional()
  original_capacity?: number;

  /**
   * 电池当前容量 mAh
   */
  @IsOptional()
  current_capacity?: number;

  /**
   * 充电循环次数
   */
  @IsOptional()
  cycle_count?: number;
}
