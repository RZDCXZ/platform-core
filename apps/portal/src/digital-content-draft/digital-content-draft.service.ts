import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model } from "mongoose";

import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateDigitalContentDraftDto } from "./dto/create-digital-content-draft.dto";
import {
  ListDigitalContentDraftQuery,
  ListDigitalContentDraftStatus,
} from "./dto/list-digital-content-draft.dto";
import { SuggestTagsDto } from "./dto/suggest-tags.dto";
import { UpdateDigitalContentDraftDto } from "./dto/update-digital-content-draft.dto";
import {
  DigitalContentDraft,
  DigitalContentDraftDoc,
  DigitalContentDraftDocument,
  DigitalContentDraftStatus,
} from "./entities/digital-content-draft.entity";

@Injectable()
export class DigitalContentDraftService {
  constructor(
    @InjectModel(DigitalContentDraft.name)
    private readonly digitalContentDraftModel: Model<DigitalContentDraftDocument>,
  ) {}

  checkperms(dto: CreateDigitalContentDraftDto | UpdateDigitalContentDraftDto) {
    if (dto.audioTrackMetadata) {
      const { cutPrefixMillisec, cutSuffixMillisec, durationMillisec } =
        dto.audioTrackMetadata;
      if (
        typeof cutPrefixMillisec === "number" &&
        typeof cutSuffixMillisec === "number" &&
        typeof durationMillisec === "number"
      ) {
        if (
          !(
            cutPrefixMillisec < cutSuffixMillisec &&
            cutSuffixMillisec <= durationMillisec
          )
        ) {
          throw new BadRequestException({
            code: errCodes.INVALID_CUT_META,
            message:
              "cutPrefixMillisec < cutSuffixMillisec <= durationMillisec must be satisfied",
            details: [
              {
                field: "audioTrackMetadata.cutPrefixMillisec",
                message: `cutPrefixMillisec < cutSuffixMillisec <= durationMillisec must be satisfied (current: ${cutPrefixMillisec} < ${cutSuffixMillisec} <= ${durationMillisec})`,
              },
              {
                field: "audioTrackMetadata.cutSuffixMillisec",
                message: `cutPrefixMillisec < cutSuffixMillisec <= durationMillisec must be satisfied (current: ${cutPrefixMillisec} < ${cutSuffixMillisec} <= ${durationMillisec})`,
              },
              {
                field: "audioTrackMetadata.durationMillisec",
                message: `cutPrefixMillisec < cutSuffixMillisec <= durationMillisec must be satisfied (current: ${cutPrefixMillisec} < ${cutSuffixMillisec} <= ${durationMillisec})`,
              },
            ],
          });
        }
      }
    }
  }
  create(createDto: CreateDigitalContentDraftDto) {
    this.checkperms(createDto);
    const createdDigitalContentDraft = new this.digitalContentDraftModel({
      ...createDto,
    });
    return createdDigitalContentDraft.save();
  }

  private buildFinalFilter(
    query: ListDigitalContentDraftQuery,
  ): FilterQuery<DigitalContentDraftDoc> {
    const { filter: baseFilter } = buildMongooseQuery(query);
    const orConditions: FilterQuery<DigitalContentDraftDoc>[] = [];

    if (query.author) {
      delete (baseFilter as any).author;
      baseFilter["audioTrackMetadata.author"] = query.author;
    }

    // 处理 tags 数组查询(模糊搜索)
    if (query.tags && query.tags.length > 0) {
      delete (baseFilter as any).tags;
      baseFilter.tags = {
        $in: query.tags.map((tag) => new RegExp(tag, "i")),
      };
    }
    // 处理 status 多选和 EMTPY
    if (query.status) {
      const statusArr = Array.isArray(query.status)
        ? query.status
        : [query.status];
      const hasEmpty = statusArr.includes(ListDigitalContentDraftStatus.EMTPY);
      const realStatus = statusArr.filter(
        (s) => s !== ListDigitalContentDraftStatus.EMTPY,
      );

      if (hasEmpty) {
        // 查无状态
        orConditions.push({ status: null }, { status: { $exists: false } });
      }
      if (realStatus.length > 0) {
        // 查选中的其它状态
        orConditions.push({ status: { $in: realStatus } });
      }
      // 删除 baseFilter.status，避免冲突
      delete (baseFilter as any).status;
    }

    // 这里以后可以继续加其他 $or 条件

    if (orConditions.length > 0) {
      return {
        $and: [baseFilter, { $or: orConditions }],
      };
    }

    return baseFilter;
  }
  count(query: ListDigitalContentDraftQuery): Promise<number> {
    const finalFilter = this.buildFinalFilter(query);
    return this.digitalContentDraftModel.countDocuments(finalFilter).exec();
  }

  list(
    query: ListDigitalContentDraftQuery,
  ): Promise<DigitalContentDraftDocument[]> {
    const { limit = 10, sort, offset = 0 } = buildMongooseQuery(query);
    const finalFilter = this.buildFinalFilter(query);
    return this.digitalContentDraftModel
      .find(finalFilter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(
    digitalContentDraftId: string,
  ): Promise<DigitalContentDraftDocument | null> {
    return this.digitalContentDraftModel.findById(digitalContentDraftId).exec();
  }

  async update(
    digitalContentDraftId: string,
    updateDto: UpdateDigitalContentDraftDto,
  ): Promise<DigitalContentDraftDocument | null> {
    this.checkperms(updateDto);

    // 查找文档是否存在
    const digitalContentDraft = await this.digitalContentDraftModel
      .findById(digitalContentDraftId)
      .exec();

    if (!digitalContentDraft) {
      throw new NotFoundException({
        code: errCodes.DIGITAL_CONTENT_DRAFT_NOT_FOUND,
        message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
        details: [
          {
            field: "digitalContentDraftId",
            message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
          },
        ],
      });
    }

    // 处理需要支持清空的字段
    const updateData: any = { ...updateDto };

    // 如果 assignTo 传入 null，则清空该字段
    if (updateDto.assignTo === null) {
      updateData.$unset = { ...updateData.$unset, assignTo: true };
      delete updateData.assignTo;
    }

    // 如果 tags 传入 null，则清空该字段
    if (updateDto.tags === null) {
      updateData.$unset = { ...updateData.$unset, tags: true };
      delete updateData.tags;
    }

    // 如果 status 传入 null，则清空该字段
    if (updateDto.status === null) {
      updateData.$unset = { ...updateData.$unset, status: true };
      delete updateData.status;
    }

    return this.digitalContentDraftModel
      .findByIdAndUpdate(digitalContentDraftId, updateData, { new: true })
      .exec();
  }
  delete(digitalContentDraftId: string) {
    return this.digitalContentDraftModel
      .findByIdAndDelete(digitalContentDraftId)
      .exec();
  }
  async assignTo(
    digitalContentDraftId: string,
    assignTo: string,
    updateBy?: string,
  ) {
    //判断分配用户是否存在
    try {
      await getUser({ path: { userId: assignTo } });
    } catch (error) {
      throw new NotFoundException({
        code: errCodes.USER_NOT_FOUND,
        message: ` User ${assignTo} not found.`,
        details: [
          {
            field: "assignTo",
            message: ` User ${assignTo} not found.`,
          },
        ],
      });
    }
    return this.digitalContentDraftModel
      .findByIdAndUpdate(
        digitalContentDraftId,
        [
          {
            $set: {
              assignTo,
              updateBy,
              status: {
                $ifNull: ["$status", DigitalContentDraftStatus.ASSIGNED],
              },
            },
          },
        ],

        { new: true },
      )
      .exec();
  }
  async updateStatus(
    digitalContentDraftId: string,
    status: DigitalContentDraftStatus,
    updateBy?: string,
  ) {
    return this.digitalContentDraftModel
      .findByIdAndUpdate(
        digitalContentDraftId,
        {
          status,
          updateBy,
        },
        { new: true },
      )
      .exec();
  }

  async countSuggestTags(_queryDto: SuggestTagsDto): Promise<number> {
    const result = await this.digitalContentDraftModel
      .aggregate([
        // 展开 tags 数组
        { $unwind: "$tags" },
        // 按 tag 分组
        { $group: { _id: "$tags" } },
        // 统计总数
        { $count: "total" },
      ])
      .exec();

    return result.length > 0 ? result[0].total : 0;
  }

  async suggestTags(queryDto: SuggestTagsDto): Promise<string[]> {
    const result = await this.digitalContentDraftModel
      .aggregate([
        // 展开 tags 数组
        { $unwind: "$tags" },
        // 按 tag 分组，获取最后使用时间
        {
          $group: {
            _id: "$tags",
            lastUsedAt: { $max: "$createAt" },
          },
        },
        // 按最后使用时间倒序排列
        { $sort: { lastUsedAt: -1 } },
        // 条件性添加分页阶段
        ...(queryDto._offset ? [{ $skip: queryDto._offset }] : []),
        ...(queryDto._limit ? [{ $limit: queryDto._limit }] : []),
      ])
      .exec();

    return result.map((item) => item._id);
  }
}
