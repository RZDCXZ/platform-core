import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateResellerDto } from "./dto/create-reseller.dto";
import { ListResellerQuery } from "./dto/list-reseller.dto";
import { UpdateResellerStockDto } from "./dto/update-reseller-stock.dto";
import { UpdateResellerDto } from "./dto/update-reseller.dto";
import { Reseller, ResellerDocument } from "./entities/reseller.entity";

@Injectable()
export class ResellerService {
  constructor(
    @InjectModel(Reseller.name)
    private readonly resellerModel: Model<ResellerDocument>,
  ) {}

  async create(createDto: CreateResellerDto) {
    const createdReseller = new this.resellerModel(createDto);
    return await createdReseller.save();
  }

  count(query: ListResellerQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.resellerModel.countDocuments(filter).exec();
  }

  list(query: ListResellerQuery): Promise<ResellerDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.resellerModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<ResellerDocument> {
    return this.resellerModel.findById(id).exec();
  }

  getByNameAndBu(name: string, bu: string): Promise<ResellerDocument> {
    return this.resellerModel
      .findOne({
        name,
        bu,
      })
      .exec();
  }

  update(id: string, updateDto: UpdateResellerDto): Promise<ResellerDocument> {
    return this.resellerModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  upsert(reseller: CreateResellerDto): Promise<ResellerDocument> {
    return this.resellerModel
      .findOneAndUpdate({ name: reseller.name }, reseller, {
        upsert: true,
        new: true,
      })
      .exec();
  }

  updateStock(
    id: string,
    updateDto: UpdateResellerStockDto,
  ): Promise<ResellerDocument> {
    return this.resellerModel
      .findByIdAndUpdate(
        id,
        {
          $set: {
            lastOutboundTxn: updateDto.lastOutboundTxnId,
            lastOutboundQty: updateDto.lastOutboundQty,
            lastOutboundAt: updateDto.lastOutboundAt,
          },
          $inc: { totalOutboundQty: updateDto.lastOutboundQty },
        },
        { new: true },
      )
      .exec();
  }

  delete(id: string) {
    return this.resellerModel.findByIdAndDelete(id).exec();
  }
}
