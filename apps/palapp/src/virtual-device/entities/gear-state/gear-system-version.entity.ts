import { ApiProperty } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

export class PalAppGearSystemVersion {
  /**
   * 当前 build 版本
   */
  @IsOptional()
  current_build?: number;

  /**
   * 当前版本
   */
  @IsOptional()
  currenct_version?: string;

  /**
   * 更新时间
   */
  @IsOptional()
  @ApiProperty({
    name: "update_at",
    type: "number",
    format: "epoch-millis",
  })
  update_at?: number;

  /**
   * 当前安装的 build 版本
   */
  @IsOptional()
  installing_build?: number;

  /**
   * 当前安装的版本
   */
  @IsOptional()
  installing_version?: string;

  /**
   * 安装进度
   */
  @IsOptional()
  installing_percentage?: number;
}
