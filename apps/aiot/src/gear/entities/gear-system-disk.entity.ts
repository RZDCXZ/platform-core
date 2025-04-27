import { IsOptional } from "class-validator";

export class GearSystemDisk {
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
