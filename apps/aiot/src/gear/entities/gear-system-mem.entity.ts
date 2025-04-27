import { IsOptional } from "class-validator";

export class GearSystemMem {
  /**
   * 总数 KB
   */
  @IsOptional()
  total?: number;

  /**
   * 空闲 KB
   */
  @IsOptional()
  free?: number;

  /**
   * 已使用 KB
   */
  @IsOptional()
  used?: number;
}
