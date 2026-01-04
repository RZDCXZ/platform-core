import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class GetLatestVersionDto {
  /**
   * 设备 SN
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    description: "设备 SN",
  })
  sn?: string;
}
