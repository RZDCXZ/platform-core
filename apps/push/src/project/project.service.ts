import { getPartner } from '@haivivi/portal-sdk-ts-fetch';
import {
  HttpStatus,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';

import { errCodes } from 'src/common';
import { BaseDeleteDto } from 'src/common/base-delete.dto';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateProjectDto } from './dto/create-project.dto';
import { ListProjectQuery } from './dto/list-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project, ProjectDocument } from './entities/project.entity';

const changeDto = (dto: ListProjectQuery) => {
  const { withDeleted, onlyDeleted, ...rest } = dto;
  return {
    ...rest,
    ...(!withDeleted && { deleteAt: { $exists: false } }),
    ...(onlyDeleted && { deleteAt: { $exists: true } }),
  };
};

@Injectable()
export class ProjectService {
  constructor(
    @InjectModel(Project.name)
    private readonly ProjectModel: Model<ProjectDocument>,
  ) {}

  async checkParams(dto: CreateProjectDto | UpdateProjectDto) {
    if (dto.partner) {
      const partner = await getPartner({
        path: { searchCriteria: `loginNsKey:${dto.partner}` },
      });
      if (partner.response.status !== HttpStatus.OK) {
        throw new NotFoundException({
          code: errCodes.PARTNER_NOT_FOUND,
          message: `Partner ${dto.partner} not found.`,
          details: [
            {
              field: 'partner',
              message: `Partner ${dto.partner} not found.`,
            },
          ],
        });
      }
    }
  }

  async create(createDto: CreateProjectDto): Promise<ProjectDocument> {
    await this.checkParams(createDto);
    const createdRecord = new this.ProjectModel(createDto);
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

  async update(
    id: string,
    updateDto: UpdateProjectDto,
  ): Promise<ProjectDocument | null> {
    await this.checkParams(updateDto);
    return this.ProjectModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.ProjectModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async restore(projectId: string) {
    const project = await this.ProjectModel.findById(projectId);
    if (!project) {
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `Project ${projectId} not found.`,
        details: [
          {
            field: 'projectId',
            message: `Project ${projectId} not found.`,
          },
        ],
      });
    }
    if (!project?.deleteBy || !project?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.PROJECT_CANNOT_RESTORE,
        message: `Project ${projectId} is not deleted and cannot be restored.`,
        details: [
          {
            field: 'projectId',
            message: `Project ${projectId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.ProjectModel.findByIdAndUpdate(
      projectId,
      {
        $unset: { deleteBy: 1, deleteAt: 1 },
      },
      { new: true },
    ).exec();
  }
}
