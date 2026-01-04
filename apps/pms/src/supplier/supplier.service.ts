import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";
import {
  Material,
  MaterialDocument,
} from "src/material/entities/material.entity";

import { CreateSupplierDto } from "./dto/create-supplier.dto";
import { ListSupplierQuery } from "./dto/list-supplier.dto";
import { UpdateSupplierDto } from "./dto/update-supplier.dto";
import { Supplier, SupplierDocument } from "./entities/supplier.entity";

@Injectable()
export class SupplierService {
  constructor(
    @InjectModel(Supplier.name)
    private readonly supplierModel: Model<SupplierDocument>,
    @InjectModel(Material.name)
    private readonly materialModel: Model<MaterialDocument>,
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

  async delete(id: string) {
    // 删除供应商
    const deleted = await this.supplierModel.findByIdAndDelete(id).exec();
    if (deleted) {
      // 删除物料中的供应商
      await this.materialModel.updateMany(
        { suppliers: id }, // 查询条件
        { $pull: { suppliers: id } },
      );
    }
    return deleted;
  }
}
