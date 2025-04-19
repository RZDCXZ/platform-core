import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateProductDto } from "./dto/create-product.dto";
import { ListProductQuery } from "./dto/list-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { Product, ProductDocument } from "./entities/product.entity";

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async create(createDto: CreateProductDto) {
    const createdProduct = new this.productModel(createDto);
    return await createdProduct.save();
  }

  count(query: ListProductQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.productModel.countDocuments(filter).exec();
  }

  list(query: ListProductQuery): Promise<ProductDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.productModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<ProductDocument> {
    return this.productModel.findById(id).exec();
  }

  getBySku(sku: string): Promise<ProductDocument> {
    return this.productModel.findOne({ sku }).exec();
  }

  update(id: string, updateDto: UpdateProductDto): Promise<ProductDocument> {
    return this.productModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  upsert(product: CreateProductDto) {
    return this.productModel
      .findOneAndUpdate({ code: product.code }, product, {
        upsert: true,
        new: true,
      })
      .exec();
  }

  delete(id: string) {
    return this.productModel.findByIdAndDelete(id).exec();
  }
}
