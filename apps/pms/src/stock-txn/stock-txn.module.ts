import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { StockTxn, StockTxnSchema } from "./entities/stock-txn.entity";
import { StockTxnController } from "./stock-txn.controller";
import { StockTxnService } from "./stock-txn.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: StockTxn.name,
        schema: StockTxnSchema,
      },
    ]),
  ],
  controllers: [StockTxnController],
  providers: [StockTxnService],
  exports: [StockTxnService],
})
export class StockTxnModule {}
