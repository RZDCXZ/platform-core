import { IsOptional } from "class-validator";

export class PalAppGearSystemCpu {
  /**
   * 5 分钟的平均 load
   */
  @IsOptional()
  load_avg?: number;

  /**
   * cores
   */
  @IsOptional()
  cores?: number;

  /**
   * 摄氏度
   */
  @IsOptional()
  temperature?: number;
}
