import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import dayjs from "@repo/ts-utils/dayjs";
import { Model } from "mongoose";

import { DataAggregationService } from "./data-aggregation.service";
import { StockTrend } from "./entities/stock-snapshot-daily-timeline.result.entity";
import {
  StockSnapshot,
  StockSnapshotDocument,
} from "./entities/stock-snapshot.entity";

@Injectable()
export class DataAggregationScheduleService {
  constructor(
    @InjectModel(StockSnapshot.name)
    private readonly stockSnapshotModel: Model<StockSnapshotDocument>,
    private readonly dataAggregationService: DataAggregationService,
  ) {}
  async takeStockSnapshot(
    shouldAggregate = true,
    shouldSaveDB = true,
  ): Promise<StockTrend> {
    const now = dayjs(new Date()).startOf("hour").toDate();
    const snapshots = await this.dataAggregationService.generateStockAgg();

    if (shouldSaveDB) {
      const ops = snapshots.map((v) => {
        const { mfrNo, lotNo, sellerNo, seriesNo, sku, reseller } = v;
        return {
          updateOne: {
            filter: {
              cutoffTime: now,
              mfrNo,
              lotNo,
              sellerNo,
              seriesNo,
              sku,
              reseller,
            },
            update: {
              $set: {
                cutoffTime: now,
                ...v,
              },
            },
            upsert: true,
          },
        };
      });
      ops.length && (await this.stockSnapshotModel.bulkWrite(ops));
    }

    if (shouldAggregate) {
      // 聚合所有快照数据
      const aggregated = snapshots.reduce(
        (acc, curr) => ({
          cutoffTime: now,
          availableStock: acc.availableStock + curr.availableStock,
          toBeDestroyed: acc.toBeDestroyed + curr.toBeDestroyed,
          destroyed: acc.destroyed + curr.destroyed,
          toBeReceived: acc.toBeReceived + curr.toBeReceived,
          abnormalShipped: acc.abnormalShipped + curr.abnormalShipped,
          toBeShipped: acc.toBeShipped + curr.toBeShipped,
          refundOnly: acc.refundOnly + curr.refundOnly,
          usedAfterDestroyed: acc.usedAfterDestroyed + curr.usedAfterDestroyed,
          unAvailableStock: acc.unAvailableStock + curr.unAvailableStock,
        }),
        {
          cutoffTime: now,
          availableStock: 0,
          toBeDestroyed: 0,
          destroyed: 0,
          toBeReceived: 0,
          abnormalShipped: 0,
          toBeShipped: 0,
          refundOnly: 0,
          usedAfterDestroyed: 0,
          unAvailableStock: 0,
        },
      );

      return aggregated;
    }
  }
}
