import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

import { LogRecordAction } from "src/lib/log";

export class DeviceLogPayloadUftChaned {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(LogRecordAction)
  @ApiProperty({
    enum: LogRecordAction,
    enumName: "LogRecordAction",
  })
  type: string;

  /**
   * 拥有者ID
   */
  @IsNotEmpty()
  @IsMongoId()
  owner: string;

  /**
   * pal ID
   */
  @IsOptional()
  @IsMongoId()
  ownerPalId?: string;
}
