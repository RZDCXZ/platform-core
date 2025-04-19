import {
  Inject,
  Injectable,
  BadRequestException,
  forwardRef,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { ObjectId } from "mongodb";
import { isValidObjectId, Model } from "mongoose";

import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { ResourceService } from "src/resource/resource.service";

import { CreateResourceLabelDto } from "./dto/create-resource-label.dto";
import { ListResourceLabelQuery } from "./dto/list-resource-label.dto";
import { UpdateResourceLabelDto } from "./dto/update-resource-label.dto";
import {
  ResourceLabel,
  ResourceLabelDocument,
} from "./entities/resource-label.entity";

@Injectable()
export class ResourceLabelService {
  constructor(
    @InjectModel(ResourceLabel.name)
    private readonly ResourceLabelModel: Model<ResourceLabelDocument>,
    @Inject(forwardRef(() => ResourceService))
    private readonly resourceService: ResourceService,
  ) {}

  async create(createDto: CreateResourceLabelDto) {
    // 将 partnerId 转换为 partner
    const { partnerId, ...rest } = createDto;
    const createdResourceLabel = new this.ResourceLabelModel({
      ...rest,
      partner: partnerId,
    });
    return createdResourceLabel.save();
  }

  count(query: ListResourceLabelQuery): Promise<number> {
    const { partnerId, ...rest } = query;
    const { filter } = buildMongooseQuery({
      ...rest,
      partner: partnerId,
    });
    return this.ResourceLabelModel.countDocuments(filter).exec();
  }

  list(query: ListResourceLabelQuery): Promise<ResourceLabelDocument[]> {
    const { partnerId, ...rest } = query;
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery({
      ...rest,
      partner: partnerId,
    });
    return this.ResourceLabelModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(searchCriteria: string): Promise<ResourceLabelDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.ResourceLabelModel.findById(searchCriteria).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.ResourceLabelModel.findOne(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  async update(
    searchCriteria: string,
    updateDto: UpdateResourceLabelDto,
  ): Promise<ResourceLabelDocument | null> {
    // 将 partnerId 转换为 partner
    const { partnerId, ...rest } = updateDto;
    const updateData = partnerId ? { ...rest, partner: partnerId } : rest;

    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.ResourceLabelModel.findByIdAndUpdate(
        searchCriteria,
        updateData,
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
        return this.ResourceLabelModel.findOneAndUpdate(query, updateData, {
          new: true,
        }).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return null;
  }

  async delete(id: string) {
    // 先获取要删除的标签
    const label = await this.ResourceLabelModel.findById(id).exec();
    if (label) {
      // 清除使用此标签的资源
      await this.resourceService.removeLabel(label.id);
    }
    return this.ResourceLabelModel.findByIdAndDelete(id).exec();
  }

  /**
   * 批量更新标签的资源计数
   */
  async updateResourceCount(
    oldLabelIds: string[] = [],
    newLabelIds: string[] = [],
  ) {
    const oldLabels = oldLabelIds.map((v) => new ObjectId(v));
    const newLabels = newLabelIds.map((v) => new ObjectId(v));
    await this.ResourceLabelModel.updateMany(
      {
        $or: [
          // 新标签集合中不存在的旧标签(需要 -1)
          {
            _id: {
              $in: oldLabels,
              $nin: newLabels,
            },
          },
          // 旧标签集合中不存在的新标签(需要 +1)
          {
            _id: {
              $in: newLabels,
              $nin: oldLabels,
            },
          },
        ],
      },
      [
        {
          $set: {
            resourceCount: {
              $cond: {
                if: {
                  $in: ["$_id", oldLabels],
                },
                then: { $subtract: ["$resourceCount", 1] }, // 原有标签，减1
                else: { $add: ["$resourceCount", 1] }, // 新增标签，加1
              },
            },
          },
        },
      ],
    );
  }

  /**
   * 增加标签的资源计数
   */
  async incrementResourceCount(labelIds: string[] = []) {
    if (labelIds.length) {
      await this.ResourceLabelModel.updateMany(
        { _id: { $in: labelIds } },
        { $inc: { resourceCount: 1 } },
      );
    }
  }

  /**
   * 减少标签的资源计数
   */
  async decrementResourceCount(labelIds: string[] = []) {
    if (labelIds.length) {
      await this.ResourceLabelModel.updateMany(
        { _id: { $in: labelIds } },
        { $inc: { resourceCount: -1 } },
      );
    }
  }

  /**
   * 验证标签是否存在
   */
  async validateLabelIds(partnerId: string, labelIds?: string[]) {
    if (!labelIds?.length) return;

    // 查询存在的标签
    const existingLabels = await this.ResourceLabelModel.find({
      _id: { $in: labelIds },
      partner: partnerId,
    }).select("id");

    const existingIds = existingLabels.map((label) => label.id);
    const notFoundIds = labelIds.filter((id) => !existingIds.includes(id));

    if (notFoundIds.length) {
      throw new BadRequestException({
        code: errCodes.RESOURCE_LABEL_NOT_FOUND,
        message: `Label ids not found: ${notFoundIds.join(", ")}`,
        details: [
          {
            field: "labelIds",
            message: `Label ids not found: ${notFoundIds.join(", ")}`,
          },
        ],
      });
    }
  }
}
