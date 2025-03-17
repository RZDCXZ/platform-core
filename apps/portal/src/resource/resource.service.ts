import {
  Inject,
  Injectable,
  forwardRef,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { ResourceLabelService } from 'src/resource-label';

import { CreateResourceDto } from './dto/create-resource.dto';
import { ListResourceQuery } from './dto/list-resource.dto';
import { UpdateResourceDto } from './dto/update-resource.dto';
import { Resource, ResourceDocument } from './entities/resource.entity';

@Injectable()
export class ResourceService {
  constructor(
    @InjectModel(Resource.name)
    private readonly ResourceModel: Model<ResourceDocument>,
    @Inject(forwardRef(() => ResourceLabelService))
    private readonly resourceLabelService: ResourceLabelService,
  ) {}

  async create(createDto: CreateResourceDto): Promise<ResourceDocument> {
    const { partnerId, ...rest } = createDto;
    const createdResource = new this.ResourceModel({
      ...rest,
      partner: partnerId,
    });
    await createdResource.save();

    // 更新标签数量
    await this.resourceLabelService.incrementResourceCount(createDto.labelKeys);

    // 返回带有填充标签的资源
    return this.get(createdResource.id);
  }

  count(query: ListResourceQuery): Promise<number> {
    const { partnerId, ...rest } = query;
    const { filter } = buildMongooseQuery({
      ...rest,
      partner: partnerId,
    });
    return this.ResourceModel.countDocuments(filter).exec();
  }

  list(query: ListResourceQuery): Promise<ResourceDocument[]> {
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
    return this.ResourceModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .populate('labels')
      .exec();
  }

  async get(id: string): Promise<ResourceDocument> {
    const resource = await this.ResourceModel.findById(id)
      .populate('labels')
      .exec();
    if (!resource) {
      throw new NotFoundException(`Resource ${id} not found`);
    }
    return resource;
  }

  async update(
    id: string,
    updateDto: UpdateResourceDto,
  ): Promise<ResourceDocument> {
    const { partnerId, ...rest } = updateDto;
    const updateData = partnerId ? { ...rest, partner: partnerId } : rest;

    // 如果更新包含标签变更
    if (updateData.labelKeys) {
      // 获取原有资源
      const oldResource = await this.get(id);
      // 更新标签计数
      await this.resourceLabelService.updateResourceCount(
        oldResource.labelKeys,
        updateData.labelKeys,
      );
    }

    const updated = await this.ResourceModel.findByIdAndUpdate(id, updateData, {
      new: true,
    })
      .populate('labels')
      .exec();

    if (!updated) {
      throw new NotFoundException(`Resource ${id} not found`);
    }
    return updated;
  }

  async delete(id: string) {
    // 获取要删除的资源
    const resource = await this.ResourceModel.findById(id);
    if (resource?.labelKeys?.length) {
      // 更新标签数量
      await this.resourceLabelService.decrementResourceCount(
        resource.labelKeys,
      );
    }

    return this.ResourceModel.findByIdAndDelete(id).exec();
  }

  /**
   * 从资源的标签列表中移除指定标签
   */
  async removeLabel(labelKey: string) {
    return this.ResourceModel.updateMany(
      { labelKeys: labelKey },
      { $pull: { labelKeys: labelKey } },
    );
  }
}
