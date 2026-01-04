import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { last } from "lodash";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { CounterService } from "src/counter";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { BaseDeleteDto } from "src/mongo";

import { AddBomDto } from "./dto/add-bom.dto";
import { AddMaterialResourceDto } from "./dto/add-resource.dto";
import { CreateMaterialDto } from "./dto/create-material.dto";
import { ListMaterialQuery } from "./dto/list-material.dto";
import { SuggestCodeDto } from "./dto/suggest-code.dto";
import { UpdateBomDto } from "./dto/update-bom.dto";
import { UpdateMaterialDto } from "./dto/update-material.dto";
import { UpdateMaterialResourceDto } from "./dto/update-resource.dto";
import { UpsertMaterialDto } from "./dto/upsert-material.dto";
import { BomItem } from "./entities/bom-item.entity";
import { Material, MaterialDocument } from "./entities/material.entity";
import { MaterialResource } from "./entities/resource.entity";

const changeBomDto = (obj: AddBomDto) => {
  const { materialId, ...rest } = obj;
  return {
    ...rest,
    ...(materialId && { material: materialId }),
  };
};

const changeSupplierDto = (
  obj: CreateMaterialDto | UpdateMaterialDto | ListMaterialQuery,
) => {
  const { supplierIds, ...rest } = obj;
  return {
    ...rest,
    ...(supplierIds && { suppliers: supplierIds }),
  };
};

const CodeLimit = 9999;
const RetryLimit = 10;

@Injectable()
export class MaterialService {
  constructor(
    @InjectModel(Material.name)
    private readonly materialModel: Model<MaterialDocument>,
    private readonly counterService: CounterService,
  ) {}

  async create(createDto: CreateMaterialDto) {
    const { code, type } = createDto;
    const counterName = `${Material.name}-type-${type}`;

    const createProcessor = async (dto: CreateMaterialDto) => {
      const supplierDto = changeSupplierDto(dto);
      const createdMaterial = new this.materialModel(supplierDto);
      await createdMaterial.save();
      await this.counterService.conditionalIncrement({
        name: counterName,
        expectedCount: Number(dto.code.slice(4, 8)) - 1,
      });
      return createdMaterial;
    };

    if (code) {
      return createProcessor(createDto);
    } else {
      let attempt: number = 0;
      // 为预防导入和创建冲突 这里设置retry
      while (attempt < RetryLimit) {
        attempt++;
        try {
          createDto.code = await this.generateCode({ type });
          return createProcessor(createDto);
        } catch (error: any) {
          if (error.code === 11000) {
            if (attempt >= RetryLimit) {
              throw new BadRequestException({
                code: errCodes.MATERIAL_CODE_DUPLICATE_LIMIT,
                message: `Failed to create material after ${RetryLimit} retries due to code conflicts.`,
                details: [
                  {
                    message: "Too many duplicate code generation attempts.",
                    field: "code",
                  },
                ],
              });
            }
            continue;
          }
          // 其他错误直接抛出
          throw error;
        }
      }
    }
  }

  count(query: ListMaterialQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeSupplierDto(query));
    return this.materialModel.countDocuments(filter).exec();
  }

  list(query: ListMaterialQuery): Promise<MaterialDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeSupplierDto(query));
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
    const supplierDto = changeSupplierDto(updateDto);
    return this.materialModel
      .findByIdAndUpdate(id, supplierDto, { new: true })
      .exec();
  }

  async upsert(material: UpsertMaterialDto) {
    return this.materialModel
      .findOneAndUpdate({ code: material.code }, material, { new: true })
      .exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.materialModel
      .findByIdAndUpdate(id, deleteDto, { new: true })
      .exec();
  }

  async generateCode({ type }: SuggestCodeDto): Promise<string> {
    const counterName = `${Material.name}-type-${type}`;

    // 用一个游标循环，直到找到未被占用的 code
    while (true) {
      const _count =
        (await this.counterService.getCounter({
          name: counterName,
        })) + 1;
      // 超出范围报错
      if (_count > CodeLimit) {
        throw new BadRequestException({
          code: errCodes.MATERIAL_CODE_OVER_LIMIT,
          message: "All material codes for this type are occupied.",
          details: [
            {
              message: "All material codes for this type are occupied.",
              field: "code",
            },
          ],
        });
      }
      const attemptCode = `${type}${_count.toString().padStart(4, "0")}`;

      // 查询数据库中是否已存在该 code
      const exists = await this.materialModel.exists({ code: attemptCode });

      // 不存在 则说明code可用 直接返回
      if (!exists) {
        return attemptCode;
      }
      // 如果存在了 counter得进行累加了
      await this.counterService.incrementCounter({ name: counterName });
      // 继续尝试下一个
    }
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
    return last(material?.bom);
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
    return last(material?.resources);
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
