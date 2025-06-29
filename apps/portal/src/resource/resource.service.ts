import {
  Inject,
  Injectable,
  forwardRef,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { ResourceLabelService } from "src/resource-label";

import { CreateResourceDto } from "./dto/create-resource.dto";
import { ListResourceQuery } from "./dto/list-resource.dto";
import { UpdateResourceDto } from "./dto/update-resource.dto";
import { Resource, ResourceDocument } from "./entities/resource.entity";

const changeDto = (
  obj: ListResourceQuery | CreateResourceDto | UpdateResourceDto,
) => {
  const { partnerId, labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(partnerId && { partner: partnerId }),
    ...(labelIds && { labels: labelIds }),
  };
};

@Injectable()
export class ResourceService {
  constructor(
    @InjectModel(Resource.name)
    private readonly ResourceModel: Model<ResourceDocument>,
    @Inject(forwardRef(() => ResourceLabelService))
    private readonly resourceLabelService: ResourceLabelService,
  ) {}

  async create(createDto: CreateResourceDto): Promise<ResourceDocument> {
    const createdResource = new this.ResourceModel(changeDto(createDto));
    await createdResource.save();

    // 更新标签数量
    await this.resourceLabelService.incrementResourceCount(createDto.labelIds);

    // 返回带有填充标签的资源
    return this.get(createdResource.id);
  }

  count(query: ListResourceQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.ResourceModel.countDocuments(filter).exec();
  }

  list(query: ListResourceQuery): Promise<ResourceDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.ResourceModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async get(id: string): Promise<ResourceDocument> {
    const resource = await this.ResourceModel.findById(id).exec();
    if (!resource) {
      throw new NotFoundException(`Resource ${id} not found`);
    }
    return resource;
  }

  async update(
    id: string,
    updateDto: UpdateResourceDto,
  ): Promise<ResourceDocument> {
    // 获取原有资源
    const oldResource = await this.get(id);
    const updated = await this.ResourceModel.findByIdAndUpdate(
      id,
      changeDto(updateDto),
      {
        new: true,
      },
    ).exec();

    if (!updated) {
      throw new NotFoundException(`Resource ${id} not found`);
    }
    // 如果更新包含标签变更
    if (updateDto.labelIds) {
      // 更新标签计数
      await this.resourceLabelService.updateResourceCount(
        oldResource.labels?.map((v) => v.id),
        updateDto.labelIds,
      );
    }
    return updated;
  }

  async delete(id: string) {
    // 获取要删除的资源
    const deleted = await this.ResourceModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      throw new NotFoundException(`Resource ${id} not found`);
    }
    if (deleted.labels?.length) {
      // 更新标签数量
      await this.resourceLabelService.decrementResourceCount(
        deleted.labels.map((v) => v.id),
      );
    }

    return deleted;
  }

  /**
   * 从资源的标签列表中移除指定标签
   */
  async removeLabel(labelId: string) {
    return this.ResourceModel.updateMany(
      { labels: labelId },
      { $pull: { labels: labelId } },
    );
  }
}
