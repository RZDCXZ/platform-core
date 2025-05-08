import { ApiProperty } from "@nestjs/swagger";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { StockTxnOutboundType } from "src/stock-txn";

export class OutboundDeviceDto {
  /**
   * 出库类型
   */
  @IsNotEmpty()
  @IsEnum(StockTxnOutboundType)
  @ApiProperty({
    enum: StockTxnOutboundType,
    enumName: "StockTxnOutboundType",
  })
  outboundType: StockTxnOutboundType;

  /**
   * 经销商ID
   */
  @IsOptional()
  @IsMongoId()
  resellerId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
