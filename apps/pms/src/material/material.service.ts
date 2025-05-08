import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { lodash } from "@repo/ts-utils/lodash";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { CounterService } from "src/counter";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { AddBomDto } from "./dto/add-bom.dto";
import { AddMaterialResourceDto } from "./dto/add-resource.dto";
import { CreateMaterialDto } from "./dto/create-material.dto";
import { ListMaterialQuery } from "./dto/list-material.dto";
import { UpdateBomDto } from "./dto/update-bom.dto";
import { UpdateMaterialDto } from "./dto/update-material.dto";
import { UpdateMaterialResourceDto } from "./dto/update-resource.dto";
import { UpsertMaterialDto } from "./dto/upsert-material.dto";
import { BomItem } from "./entities/bom-item.entity";
import {
  Material,
  MaterialColor,
  MaterialDocument,
  MaterialTexture,
  MaterialType,
} from "./entities/material.entity";
import { MaterialResource } from "./entities/resource.entity";

const changeBomDto = (obj: AddBomDto) => {
  const { materialId, ...rest } = obj;
  return {
    ...rest,
    ...(materialId && { material: materialId }),
  };
};

@Injectable()
export class MaterialService {
  constructor(
    @InjectModel(Material.name)
    private readonly materialModel: Model<MaterialDocument>,
    private readonly counterService: CounterService,
  ) {}

  async create(createDto: CreateMaterialDto) {
    const { type, texture, color, week } = createDto;
    const createdMaterial = new this.materialModel({
      ...createDto,
      code: await this.generateCode({
        type,
        texture,
        color,
        week,
      }),
    });
    return createdMaterial.save();
  }

  count(query: ListMaterialQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.materialModel.countDocuments(filter).exec();
  }

  list(query: ListMaterialQuery): Promise<MaterialDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.materialModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<MaterialDocument> {
    return this.materialModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdateMaterialDto): Promise<MaterialDocument> {
    return this.materialModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  upsert(material: UpsertMaterialDto) {
    return this.materialModel
      .findOneAndUpdate({ code: material.code }, material, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.materialModel.findByIdAndDelete(id).exec();
  }

  async generateCode({
    type,
    texture,
    color,
    week,
  }: {
    type: MaterialType;
    texture: MaterialTexture;
    color: MaterialColor;
    week: number;
  }): Promise<string> {
    const counter = await this.counterService.incrementCounter({
      name: `${Material.name}-week-${week}`,
    });
    if (counter > 999) {
      throw new BadRequestException({
        code: errCodes.MATERIAL_OVER_WEEKLY_LIMIT,
        message: "The quantity of materials exceeds the weekly limit.",
        details: [
          {
            message: "The quantity of materials exceeds the weekly limit.",
            field: "week",
          },
        ],
      });
    }
    const version = "YW1";
    const weekStr = lodash.padStart(week.toString(), 3, "0");
    const counterStr = lodash.padStart(counter.toString(), 3, "0");
    return `${version}-${type}${texture}${color}-${weekStr}${counterStr}`;
  }

  /**
   * Bom
   */

  /**
   * Get bom item
   *
   * @param materialId
   * @param bomItemMid
   * @returns
   */
  async getBomItem(materialId: string, bomItemMid: string): Promise<BomItem> {
    const material = await this.materialModel.findById(materialId).exec();
    return material?.bom?.find((item) => item.material.id == bomItemMid);
  }

  /**
   * Add bom item
   *
   * @param materialId material id
   * @param addDto add bom item dto
   * @returns
   */
  async addBomItem(
    materialId: string,
    addDto: AddBomDto,
  ): Promise<BomItem | undefined> {
    const material = await this.materialModel
      .findOneAndUpdate(
        // only update if bom item not exists in bom list
        {
          _id: materialId,
          "bom.material": { $ne: addDto.materialId },
        },
        { $push: { bom: changeBomDto(addDto) } },
        { new: true },
      )
      .exec();
    return lodash.last(material?.bom);
  }

  async updateBomItem(
    materialId: string,
    bomItemMid: string,
    updateDto: UpdateBomDto,
  ): Promise<BomItem | undefined> {
    const result = await this.materialModel
      .findOneAndUpdate(
        {
          _id: materialId,
          "bom.material": bomItemMid,
        },
        { $set: { "bom.$[element].quantity": updateDto.quantity } },
        {
          arrayFilters: [{ "element.material": bomItemMid }],
          new: true,
        },
      )
      .exec();
    return result?.bom?.find((item) => item.material.id == bomItemMid);
  }

  /**
   * Delete bom item
   *
   * @param materialId material id
   * @param bomItemMid bom item material id
   */
  async deleteBomItem(materialId: string, bomItemMid: string) {
    await this.materialModel
      .findOneAndUpdate(
        {
          _id: materialId,
          "bom.material": bomItemMid,
        },
        { $pull: { bom: { material: bomItemMid } } },
      )
      .exec();
  }

  /**
   * Resource
   */

  /**
   * Add resource
   *
   * @param materialId material id
   * @param addDto add resource dto
   * @returns
   */
  async addResource(
    materialId: string,
    addDto: AddMaterialResourceDto,
  ): Promise<MaterialResource | undefined> {
    const material = await this.materialModel
      .findOneAndUpdate(
        { _id: materialId },
        { $push: { resources: addDto } },
        { new: true },
      )
      .exec();
    return lodash.last(material?.resources);
  }

  /**
   * Update resource
   *
   * @param materialId
   * @param resourceId
   * @param updateDto
   * @returns
   */
  async updateResource(
    materialId: string,
    resourceId: string,
    updateDto: UpdateMaterialResourceDto,
  ): Promise<MaterialResource | undefined> {
    // 为了 partial update，需要将 updateDto 的字段转换为 { 'subDocs.$.field': value } 的形式
    const set = {};
    for (const field in updateDto) {
      set["resources.$." + field] = updateDto[field];
    }
    const material = await this.materialModel
      .findOneAndUpdate(
        {
          _id: materialId,
          "resources._id": resourceId,
        },
        { $set: set },
        { new: true },
      )
      .exec();
    return material?.resources?.find((item) => item.id == resourceId);
  }

  /**
   * Delete resource
   *
   * @param materialId material id
   * @param resourceId resource id
   */
  async deleteResource(materialId: string, resourceId: string) {
    await this.materialModel
      .findOneAndUpdate(
        {
          _id: materialId,
          "resources._id": resourceId,
        },
        { $pull: { resources: { _id: resourceId } } },
      )
      .exec();
  }
}
