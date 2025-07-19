import { Injectable, PreconditionFailedException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isValidObjectId, Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateRecipientDto } from "./dto/create-recipient.dto";
import { ListRecipientQuery } from "./dto/list-recipient.dto";
import { UpdateRecipientDto } from "./dto/update-recipient.dto";
import { UpsertRecipientDto } from "./dto/upsert-recipient.dto";
import { Recipient, RecipientDocument } from "./entities/recipient.entity";

@Injectable()
export class RecipientService {
  constructor(
    @InjectModel(Recipient.name)
    private readonly RecipientModel: Model<RecipientDocument>,
  ) {}

  async create(createDto: CreateRecipientDto): Promise<RecipientDocument> {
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

  async get(searchCriteria: string): Promise<RecipientDocument | null> {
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
    return null;
  }

  async update(
    id: string,
    updateDto: UpdateRecipientDto,
  ): Promise<RecipientDocument | null> {
    const recipient = await this.RecipientModel.findByIdAndUpdate(
      id,
      updateDto,
      {
        new: true,
      },
    );
    // 如果 updateDto 中包含 phone 字段，无论是否为空，都要更新
    if (recipient && "phone" in updateDto) {
      recipient.phone = updateDto.phone;
      return recipient.save();
    }
    return recipient;
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.RecipientModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async restore(recipientId: string) {
    const recipient = await this.RecipientModel.findById(recipientId);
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

  /**
   * 根据 userId 和 projectId 更新或创建收件人
   * @param dto
   * @returns
   */
  async upsert(dto: UpsertRecipientDto): Promise<RecipientDocument> {
    // 以 userId 和 project 作为唯一索引，判断是否存在
    const filter = {
      userId: dto.userId,
      project: dto.project,
    };
    let recipient = await this.RecipientModel.findOneAndUpdate(filter, dto, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: false,
    }).exec();
    // 如果 updateDto 中包含 phone 字段，无论是否为空，都要更新
    if (recipient && "phone" in dto) {
      recipient.phone = dto.phone;
      recipient = await recipient.save();
    }
    return recipient;
  }
}
