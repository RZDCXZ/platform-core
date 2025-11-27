import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsString } from "class-validator";

export class RedeemByGicCodeDto {
  /**
   * 用户 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @ApiProperty({ description: "用户 ID" })
  uid: string;

  /**
   * 礼品卡代码
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: "礼品卡代码" })
  code: string;
}
