import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional } from "class-validator";

export class UploadFile {
  /**
   * 描述
   */
  @IsOptional()
  @ApiProperty({ type: String })
  desc?: string;

  /**
   * 文件名称
   */
  @IsOptional()
  @ApiProperty({ type: String })
  name?: string;

  /**
   * 地址, 例如
   *
   * `https://oss.aliyun.com/uploads/2020/01/01/xxx.jpg`
   */
  @IsNotEmpty()
  @ApiProperty({ type: String })
  url: string;
}
