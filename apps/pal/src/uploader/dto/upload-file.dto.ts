import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class UploadFileDto {
  /**
   * 存储目录
   */
  @IsOptional()
  @IsString()
  dir?: string;

  /**
   * 文件
   */
  @ApiProperty({
    type: "string",
    format: "binary",
  })
  file: Express.Multer.File;
}
