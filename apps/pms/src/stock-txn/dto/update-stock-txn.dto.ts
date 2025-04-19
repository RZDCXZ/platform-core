import { PartialType, PickType } from "@nestjs/swagger";

import { StockTxnDoc } from "../entities/stock-txn.entity";

export class UpdateStockTxnDto extends PartialType(
  PickType(StockTxnDoc, [
    "status",
    "success",
    "total",
    "completeAt",
    "exceptions",
  ]),
) {}
