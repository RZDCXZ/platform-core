import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isValidObjectId, Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { changeProjectDto } from "src/common/change-project-dto";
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

  async checkParams(dto: CreateRecipientDto | UpdateRecipientDto) {
    if (dto.projectId) {
      const project = await this.projectService.get(dto.projectId);
      if (!project) {
        throw new NotFoundException({
          code: errCodes.PROJECT_NOT_FOUND,
          message: `Project ${dto.projectId} not found.`,
          details: [
            {
              field: "projectId",
              message: `Project ${dto.projectId} not found.`,
            },
          ],
        });
      }

      if (project.deleteAt) {
        throw new BadRequestException({
          code: errCodes.PROJECT_DELETED,
          message: `Project ${dto.projectId} is deleted`,
          details: [
            {
              field: "projectId",
              message: `Project ${dto.projectId} is deleted`,
            },
          ],
        });
      }
    }

    if (dto.userId) {
      const user = await getUser({ path: { userId: dto.userId } });
      if (!user) {
        throw new NotFoundException({
          code: errCodes.USER_NOT_FOUND,
          message: `User ${dto.userId} not found.`,
          details: [
            {
              field: "userId",
              message: `User ${dto.userId} not found.`,
            },
          ],
        });
      }
    }
  }

  async create(createDto: CreateRecipientDto): Promise<RecipientDocument> {
    await this.checkParams(createDto);
    const created = new this.RecipientModel(changeProjectDto(createDto));
    return created.save();
  }

  count(query: ListRecipientQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeProjectDto(query));
    return this.RecipientModel.countDocuments(filter).exec();
  }

  list(query: ListRecipientQuery): Promise<RecipientDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeProjectDto(query));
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
    await this.checkParams(updateDto);
    return this.RecipientModel.findByIdAndUpdate(
      id,
      changeProjectDto(updateDto),
      {
        new: true,
      },
    ).exec();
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
        $unset: { deleteBy: 1, deleteAt: 1 },
      },
      { new: true },
    ).exec();
  }

  async syncUser(userId: string) {
    const user = await getUser({ path: { userId } });
    if (user.response.status !== HttpStatus.OK) {
      throw new NotFoundException({
        code: errCodes.USER_NOT_FOUND,
        message: `User ${userId} not found.`,
        details: [
          {
            field: "userId",
            message: `User ${userId} not found.`,
          },
        ],
      });
    }
    const { email, phone, language } = user.data;
    return this.RecipientModel.findOneAndUpdate(
      { userId },
      {
        $set: {
          email,
          phone,
          language: language ? [language] : [],
        },
      },
      { new: true },
    ).exec();
  }
}
