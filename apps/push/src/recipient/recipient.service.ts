import {
  ConflictException,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isValidObjectId, Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { ProjectService } from "src/project/project.service";

import { CreateRecipientDto } from "./dto/create-recipient.dto";
import { ListRecipientQuery } from "./dto/list-recipient.dto";
import { UpdateRecipientDto } from "./dto/update-recipient.dto";
import { Recipient, RecipientDocument } from "./entities/recipient.entity";

@Injectable()
export class RecipientService {
  constructor(
    @InjectModel(Recipient.name)
    private readonly RecipientModel: Model<RecipientDocument>,
    private readonly projectService: ProjectService,
  ) {}

  async checkParams(
    dto: CreateRecipientDto | UpdateRecipientDto,
    updateId?: string,
  ) {
    const { project: projectId, userId } = dto;
    if (projectId) {
      const project = await this.projectService.getByIdOrProjectKey(projectId);
      if (!project) {
        throw new NotFoundException({
          code: errCodes.PROJECT_NOT_FOUND,
          message: `Project ${projectId} not found.`,
          details: [
            {
              field: "project",
              message: `Project ${projectId} not found.`,
            },
          ],
        });
      }
    }
    if (projectId && userId) {
      const exist = await this.RecipientModel.findOne({
        project: projectId,
        userId,
      });
      if (exist) {
        if (exist.id === updateId) return;
        throw new ConflictException({
          code: errCodes.PROJECT_USER_ID_DUPLICATE,
          message: `Project ${projectId} with User ${userId} already exist`,
          details: [
            {
              field: "project",
              message: `Project ${projectId} with User ${userId} already exist`,
            },
            {
              field: "userId",
              message: `Project ${projectId} with User ${userId} already exist`,
            },
          ],
        });
      }
    }
  }

  async create(createDto: CreateRecipientDto): Promise<RecipientDocument> {
    await this.checkParams(createDto);
    const created = new this.RecipientModel(createDto);
    return created.save();
  }

  count(query: ListRecipientQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.RecipientModel.countDocuments(filter).exec();
  }

  list(query: ListRecipientQuery): Promise<RecipientDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.RecipientModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(searchCriteria: string): Promise<RecipientDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.RecipientModel.findById(searchCriteria).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.RecipientModel.findOne(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  async update(
    id: string,
    updateDto: UpdateRecipientDto,
  ): Promise<RecipientDocument | null> {
    await this.checkParams(updateDto, id);
    const recipient = await this.RecipientModel.findByIdAndUpdate(
      id,
      updateDto,
      {
        new: true,
      },
    );
    if (!recipient)
      throw new NotFoundException({
        code: errCodes.RECIPIENT_NOT_FOUND,
        message: `recipient ${id} not found.`,
        details: [
          {
            field: "recipientId",
            message: `recipient ${id} not found.`,
          },
        ],
      });
    if (updateDto.phone) {
      recipient.phone = updateDto.phone;
      await recipient.save();
    }
    return recipient;
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.RecipientModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async restore(recipientId: string) {
    const recipient = await this.RecipientModel.findById(recipientId);
    if (!recipient) {
      throw new NotFoundException({
        code: errCodes.RECIPIENT_NOT_FOUND,
        message: `Recipient ${recipientId} not found.`,
        details: [
          {
            field: "recipientId",
            message: `Recipient ${recipientId} not found.`,
          },
        ],
      });
    }
    if (!recipient?.deleteBy || !recipient?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.RECIPIENT_CANNOT_RESTORE,
        message: `Recipient ${recipientId} is not deleted and cannot be restored.`,
        details: [
          {
            field: "recipientId",
            message: `Recipient ${recipientId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.RecipientModel.findByIdAndUpdate(
      recipientId,
      {
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
      },
      { new: true },
    ).exec();
  }
  /**
   * 根据项目Id获取所有收件人
   * @param projectId
   * @returns
   */
  async getAllByProjectId(projectId: string): Promise<RecipientDocument[]> {
    return this.RecipientModel.find({
      project: projectId,
      deleteBy: { $exists: false },
    }).exec();
  }
  /**
   * 根据Id集合获取收件人
   * @param ids
   * @returns
   */
  async getByIds(ids: string[]): Promise<RecipientDocument[]> {
    return this.RecipientModel.find({
      deleteBy: { $exists: false },
      _id: { $in: ids },
    }).exec();
  }
}
