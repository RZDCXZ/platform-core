import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { errCodes } from "src/common";

import { ListStockTxnQuery } from "./dto/list-stock-txn.dto";
import { StockTxn } from "./entities/stock-txn.entity";
import { StockTxnService } from "./stock-txn.service";

@ApiTags("stock-txn")
@ApiBearerAuth()
@Controller("stock-txns")
export class StockTxnController {
  constructor(private readonly stockTxnService: StockTxnService) {}

  /**
   * List StockTxn
   */
  @ApiOperation({ operationId: "listStockTxn" })
  @ApiOkResponse({
    description: "A paged array of stockTxn.",
    type: [StockTxn],
  })
  @Get()
  async list(@Query() query: ListStockTxnQuery, @Res() res: Response) {
    const data = await this.stockTxnService.list(query);

    if (query._count) {
      const count = await this.stockTxnService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find StockTxn by id
   */
  @ApiOperation({ operationId: "getStockTxn" })
  @ApiOkResponse({
    description: "The StockTxn with expected id.",
    type: StockTxn,
  })
  @Get(":stockTxnId")
  async get(@Param("stockTxnId") stockTxnId: string) {
    const stockTxn = await this.stockTxnService.get(stockTxnId);
    if (!stockTxn)
      throw new NotFoundException({
        code: errCodes.STOCKTXN_NOT_FOUND,
        message: `StockTxn ${stockTxnId} not found.`,
        details: [
          {
            message: `StockTxn ${stockTxnId} not found.`,
            field: "stockTxnId",
          },
        ],
      });
    return stockTxn;
  }
}
