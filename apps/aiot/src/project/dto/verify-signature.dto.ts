import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class VerifySignatureDto {
  /**
   * 原生请求体数据
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: "原生请求体数据" })
  data!: string;

  /**
   * 签名
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: "签名" })
  signature!: string;
}

export class VerifySignatureRes {
  /**
   * 是否合法
   */
  @ApiProperty({ description: "是否合法" })
  isValid: boolean;

  /**
   * 设备 EID
   */
  @ApiProperty({ description: "设备 EID" })
  eid: string;
}
