import { Type } from "class-transformer";
import { IsDate, IsMongoId, IsNotEmpty, IsNumber } from "class-validator";

export class UpdateResellerStockDto {
  /**
   * 最近出库记录
   */
  @IsNotEmpty()
  @IsMongoId()
  lastOutboundTxnId: string;

  /**
   * 最近出库数量
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  lastOutboundQty: number;

  /**
   * 最近出库时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  lastOutboundAt: Date;
}
