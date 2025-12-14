import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class UpdateGicByRedeem {
  /**
   * 礼品卡代码
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: "礼品卡代码" })
  code: string;
}
