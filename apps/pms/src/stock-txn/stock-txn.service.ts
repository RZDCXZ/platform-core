import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateStockTxnDto } from './dto/create-stock-txn.dto';
import { ListStockTxnQuery } from './dto/list-stock-txn.dto';
import { UpdateStockTxnDto } from './dto/update-stock-txn.dto';
import { StockTxn, StockTxnDocument } from './entities/stock-txn.entity';

@Injectable()
export class StockTxnService {
  constructor(
    @InjectModel(StockTxn.name)
    private readonly stockTxnModel: Model<StockTxnDocument>,
  ) {}

  async create(createDto: CreateStockTxnDto) {
    const createdStockTxn = new this.stockTxnModel(createDto);
    return await createdStockTxn.save();
  }

  count(query: ListStockTxnQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.stockTxnModel.countDocuments(filter).exec();
  }

  list(query: ListStockTxnQuery): Promise<StockTxnDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.stockTxnModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<StockTxnDocument> {
    return this.stockTxnModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdateStockTxnDto): Promise<StockTxnDocument> {
    return this.stockTxnModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }
}
