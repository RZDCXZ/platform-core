import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isMongoId } from "class-validator";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateProjectDto } from "./dto/create-project.dto";
import { ListProjectQuery } from "./dto/list-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { Project, ProjectDocument } from "./entities/project.entity";

@Injectable()
export class ProjectService {
  constructor(
    @InjectModel(Project.name)
    private readonly ProjectModel: Model<ProjectDocument>,
  ) {}

  async create(createDto: CreateProjectDto): Promise<ProjectDocument> {
    const createdRecord = new this.ProjectModel(createDto);
    return createdRecord.save();
  }

  count(query: ListProjectQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.ProjectModel.countDocuments(filter).exec();
  }

  list(query: ListProjectQuery): Promise<ProjectDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.ProjectModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async getByIdOrProjectKey(
    searchCriteria: string,
  ): Promise<ProjectDocument | null> {
    if (isMongoId(searchCriteria)) {
      return this.ProjectModel.findById(searchCriteria).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.ProjectModel.findOne(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  async updateByIdOrProjectKey(
    searchCriteria: string,
    updateDto: UpdateProjectDto,
  ): Promise<ProjectDocument | null> {
    // 首先检查项目是否存在
    const project = await this.getByIdOrProjectKey(searchCriteria);
    if (!project) {
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `Project ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Project ${searchCriteria} not found.`,
          },
        ],
      });
    }

    // 根据查询条件类型执行更新
    if (isMongoId(searchCriteria)) {
      return this.ProjectModel.findByIdAndUpdate(searchCriteria, updateDto, {
        new: true,
      }).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.ProjectModel.findOneAndUpdate(query, updateDto, {
          new: true,
        }).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  async deleteByIdOrProjectKey(
    searchCriteria: string,
    deleteDto: BaseDeleteDto,
  ) {
    const project = await this.getByIdOrProjectKey(searchCriteria);
    if (!project) {
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `Project ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Project ${searchCriteria} not found.`,
          },
        ],
      });
    }
    // 检查是否是有效的 MongoDB ObjectId
    if (isMongoId(searchCriteria)) {
      return this.ProjectModel.findByIdAndUpdate(
        searchCriteria,
        deleteDto,
      ).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.ProjectModel.findOneAndUpdate(query, deleteDto).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  async restoreByIdOrProjectKey(searchCriteria: string) {
    const project = await this.getByIdOrProjectKey(searchCriteria);
    if (!project) {
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `Project ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Project ${searchCriteria} not found.`,
          },
        ],
      });
    }
    if (!project?.deleteBy || !project?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.PROJECT_CANNOT_RESTORE,
        message: `Project ${searchCriteria} is not deleted and cannot be restored.`,
        details: [
          {
            field: "projectId",
            message: `Project ${searchCriteria} is not in a deleted state.`,
          },
        ],
      });
    }
    const updateQuery = {
      $unset: {
        deleteBy: 1,
        deleteAt: 1,
      },
    };
    if (isMongoId(searchCriteria)) {
      return this.ProjectModel.findByIdAndUpdate(searchCriteria, updateQuery, {
        new: true,
      }).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.ProjectModel.findOneAndUpdate(query, updateQuery, {
          new: true,
        }).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }
}
