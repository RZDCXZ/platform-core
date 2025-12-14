import { IsBoolean, IsNotEmpty } from "class-validator";

export class UpdateGicStatusDto {
  /**
   * 启用状态
   */
  @IsNotEmpty()
  @IsBoolean()
  isActive: boolean;
}
