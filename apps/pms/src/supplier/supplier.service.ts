import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateSupplierDto } from "./dto/create-supplier.dto";
import { ListSupplierQuery } from "./dto/list-supplier.dto";
import { UpdateSupplierDto } from "./dto/update-supplier.dto";
import { Supplier, SupplierDocument } from "./entities/supplier.entity";

@Injectable()
export class SupplierService {
  constructor(
    @InjectModel(Supplier.name)
    private readonly supplierModel: Model<SupplierDocument>,
  ) {}

  async create(createDto: CreateSupplierDto) {
    const createdReseller = new this.supplierModel(createDto);
    return await createdReseller.save();
  }

  count(query: ListSupplierQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.supplierModel.countDocuments(filter).exec();
  }

  list(query: ListSupplierQuery): Promise<SupplierDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.supplierModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<SupplierDocument> {
    return this.supplierModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdateSupplierDto): Promise<SupplierDocument> {
    return this.supplierModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.supplierModel.findByIdAndDelete(id).exec();
  }
}
