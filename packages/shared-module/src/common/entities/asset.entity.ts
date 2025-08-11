import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class Asset {
  /**
   * 类型
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "类型",
    required: false,
  })
  mimeType?: string;

  /**
   * 地址
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "地址",
    required: false,
  })
  url?: string;

  /**
   * 配置
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "配置",
    required: false,
  })
  settings?: string;
}
