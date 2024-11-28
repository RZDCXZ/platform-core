import { IsOptional } from 'class-validator';

export class PalAppGearSystemDisk {
  /**
   * 总数 KB
   */
  @IsOptional()
  total?: number;

  /**
   * 可用 KB
   */
  @IsOptional()
  available?: number;
}
