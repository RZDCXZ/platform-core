import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateProjectDto } from './dto/create-project.dto';
import { ListProjectQuery } from './dto/list-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project, ProjectDocument } from './entities/project.entity';

const changeDto = (dto: ListProjectQuery) => {
  const { withDeleted, ...rest } = dto;
  return {
    ...rest,
    ...(!withDeleted && { deleteAt: { $exists: false } }),
  };
};

@Injectable()
export class ProjectService {
  constructor(
    @InjectModel(Project.name)
    private readonly ProjectModel: Model<ProjectDocument>,
  ) {}

  create(
    createBy: string,
    createDto: CreateProjectDto,
  ): Promise<ProjectDocument> {
    const createdRecord = new this.ProjectModel({ ...createDto, createBy });
    return createdRecord.save();
  }

  count(query: ListProjectQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.ProjectModel.countDocuments(filter).exec();
  }

  list(query: ListProjectQuery): Promise<ProjectDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.ProjectModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(searchCriteria: string): Promise<ProjectDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.ProjectModel.findById(searchCriteria).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(':');
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.ProjectModel.findOne(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  update(
    id: string,
    updateBy: string,
    updateDto: UpdateProjectDto,
  ): Promise<ProjectDocument | null> {
    return this.ProjectModel.findByIdAndUpdate(
      id,
      { ...updateDto, updateBy },
      {
        new: true,
      },
    ).exec();
  }

  delete(id: string) {
    return this.ProjectModel.findByIdAndUpdate(id, {
      deleteAt: Date.now(),
    }).exec();
  }
}
