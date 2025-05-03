import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, ValidateNested } from "class-validator";

export class Asset {
  /**
   * 类型
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  mimeType?: string;

  /**
   * 地址
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  url?: string;

  /**
   * 配置
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String })
  settings?: string;
}

export class MediaAssets {
  /**
   * 图片
   */
  @IsOptional()
  @ValidateNested()
  @ApiProperty({ type: Asset })
  image?: Asset;

  /**
   * mp4
   */
  @IsOptional()
  @ValidateNested()
  @ApiProperty({ type: Asset })
  mp4?: Asset;

  /**
   * riv
   */
  @IsOptional()
  @ValidateNested()
  @ApiProperty({ type: Asset })
  riv?: Asset;

  /**
   * gif
   */
  @IsOptional()
  @ValidateNested()
  @ApiProperty({ type: Asset })
  gif?: Asset;
}
