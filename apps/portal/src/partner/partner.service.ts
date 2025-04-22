import { countNamespaces, getNamespace } from "@haivivi/auth-sdk-ts-fetch";
import { countDeviceSeries, countProduct } from "@haivivi/pms-sdk-ts-fetch";
import { HttpStatus, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { lodash } from "@repo/ts-utils/lodash";
import { isValidObjectId, Model } from "mongoose";

import { settings } from "src/config";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreatePartnerDto } from "./dto/create-partner.dto";
import { ListPartnerQuery } from "./dto/list-partner.dto";
import { UpdatePartnerDto } from "./dto/update-partner.dto";
import { Partner, PartnerDocument } from "./entities/partner.entity";

const changeUpdateDto = (dto: UpdatePartnerDto) => {
  const { syncConfigWdtWeiWaiXuLie, ...rest } = dto;
  const updateDto = { ...rest };
  if (syncConfigWdtWeiWaiXuLie) {
    if (syncConfigWdtWeiWaiXuLie.store) {
      updateDto["syncConfigWdtWeiWaiXuLie.store"] =
        syncConfigWdtWeiWaiXuLie.store;
    }
    if (syncConfigWdtWeiWaiXuLie.warehouse) {
      updateDto["syncConfigWdtWeiWaiXuLie.warehouse"] =
        syncConfigWdtWeiWaiXuLie.warehouse;
    }
  }
  return updateDto;
};

@Injectable()
export class PartnerService {
  constructor(
    @InjectModel(Partner.name)
    private readonly PartnerModel: Model<PartnerDocument>,
  ) {}

  create(createDto: CreatePartnerDto) {
    const createdPartner = new this.PartnerModel(createDto);
    return createdPartner.save();
  }

  count(query: ListPartnerQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.PartnerModel.countDocuments(filter).exec();
  }

  list(query: ListPartnerQuery): Promise<PartnerDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.PartnerModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(searchCriteria: string): Promise<PartnerDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.PartnerModel.findById(searchCriteria).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.PartnerModel.findOne(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  update(
    searchCriteria: string,
    updateDto: UpdatePartnerDto,
  ): Promise<PartnerDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.PartnerModel.findByIdAndUpdate(
        searchCriteria,
        { $set: changeUpdateDto(updateDto) },
        {
          new: true,
        },
      ).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.PartnerModel.findOneAndUpdate(
          query,
          { $set: changeUpdateDto(updateDto) },
          {
            new: true,
          },
        ).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  delete(searchCriteria: string): Promise<PartnerDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.PartnerModel.findByIdAndDelete(searchCriteria).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.PartnerModel.findOneAndDelete(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  async checkScope(scope: string): Promise<boolean> {
    try {
      const resp = await getNamespace({ path: { namespaceIdOrNs: scope } });
      return resp && resp.response && resp.response.status === HttpStatus.OK;
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  checkRoles(roles: string[]): boolean {
    return roles.every((role) =>
      settings.roles
        .split(",")
        .filter(
          (role) => role.startsWith("pt:") || lodash.trim(role) === "biz:user",
        )
        .includes(role),
    );
  }

  async checkDeviceSeries(deviceSeries: number[]): Promise<boolean> {
    try {
      const resp = await countDeviceSeries({
        query: { seriesNo: deviceSeries },
      });
      if (resp.response.status !== HttpStatus.OK || !resp.data) {
        return false;
      }
      return resp.data.count >= deviceSeries.length;
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  async checkProducts(products: string[]): Promise<boolean> {
    try {
      const resp = await countProduct({ query: { sku: products } });
      if (resp.response.status !== HttpStatus.OK || !resp.data) {
        return false;
      }
      return resp.data.count >= products.length;
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  async checkNamespaces(namespaces: string[]): Promise<boolean> {
    try {
      const resp = await countNamespaces({ query: { key: namespaces } });
      if (resp.response.status !== HttpStatus.OK || !resp.data) {
        return false;
      }
      return resp.data.count >= namespaces.length;
    } catch (error) {
      console.error(error);
      return false;
    }
  }
}
