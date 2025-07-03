import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isValidObjectId, Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateMIITLicenseDto } from "./dto/create-miit-license.dto";
import { ListMIITLicenseQuery } from "./dto/list-miit-license.dto";
import { UpdateMIITLicenseDto } from "./dto/update-miit-license.dto";
import {
  MIITLicense,
  MIITLicenseDocument,
} from "./entities/miit-license.entity";

@Injectable()
export class MIITLicenseService {
  constructor(
    @InjectModel(MIITLicense.name)
    private readonly miitLicenseModel: Model<MIITLicenseDocument>,
  ) {}

  /**
   * Create MIIT license
   */
  async create(createDto: CreateMIITLicenseDto): Promise<MIITLicenseDocument> {
    const miitLicense = new this.miitLicenseModel(createDto);
    return miitLicense.save();
  }

  /**
   * List MIIT licenses with pagination and filtering
   */
  async list(query: ListMIITLicenseQuery): Promise<MIITLicenseDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.miitLicenseModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  /**
   * Count MIIT licenses
   */
  async count(query: ListMIITLicenseQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.miitLicenseModel.countDocuments(filter).exec();
  }

  /**
   * Get MIIT license by search criteria (ID or imei:value format)
   */
  get(searchCriteria: string): Promise<MIITLicenseDocument | null> {
    // Check if it's a valid MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.miitLicenseModel.findById(searchCriteria).exec();
    } else {
      // Check if it follows prop:value format
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.miitLicenseModel.findOne(query).exec();
      }
    }
    // If neither valid ObjectId nor prop:value format, return null
    return Promise.resolve(null);
  }

  /**
   * Update MIIT license by search criteria
   */
  async update(
    searchCriteria: string,
    updateDto: UpdateMIITLicenseDto,
  ): Promise<MIITLicenseDocument | null> {
    // Check if it's a valid MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.miitLicenseModel
        .findByIdAndUpdate(searchCriteria, updateDto, { new: true })
        .exec();
    } else {
      // Check if it follows prop:value format
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.miitLicenseModel
          .findOneAndUpdate(query, updateDto, { new: true })
          .exec();
      }
    }
    // If neither valid ObjectId nor prop:value format, return null
    return Promise.resolve(null);
  }

  /**
   * Delete MIIT license by search criteria
   */
  async delete(searchCriteria: string): Promise<MIITLicenseDocument | null> {
    // Check if it's a valid MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.miitLicenseModel.findByIdAndDelete(searchCriteria).exec();
    } else {
      // Check if it follows prop:value format
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.miitLicenseModel.findOneAndDelete(query).exec();
      }
    }
    // If neither valid ObjectId nor prop:value format, return null
    return Promise.resolve(null);
  }
}
