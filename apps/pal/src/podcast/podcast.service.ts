import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { DateTimeRange } from "@repo/shared-module/common/entities/datetime-range.entity";
import { timeStringToMinutes } from "@repo/ts-utils/time";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreatePodcastDto } from "./dto/create-podcast.dto";
import { ListPodcastQuery } from "./dto/list-podcast.dto";
import { UpdatePodcastDto } from "./dto/update-podcast.dto";
import { Podcast, PodcastDocument } from "./entities/podcast.entity";

const changeDto = (
  obj: CreatePodcastDto | UpdatePodcastDto | ListPodcastQuery,
) => {
  const { labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(labelIds && { labels: labelIds }),
  };
};

const changeQueryDto = (obj: ListPodcastQuery) => {
  const {
    search: _search,
    ...rest
  } = obj;
  return changeDto(rest);
};

const buildSortStage = (sort?: string): Record<string, 1 | -1> => {
  if (!sort) {
    return { createAt: -1, updateAt: -1 };
  }
  const stage: Record<string, 1 | -1> = {};
  const sortParams = sort.split(" ");
  for (const param of sortParams) {
    const key = param.startsWith("-") ? param.slice(1) : param;
    const num = param.startsWith("-") ? -1 : 1;
    stage[key] = num;
  }
  return stage;
};

@Injectable()
export class PodcastService {
  constructor(
    @InjectModel(Podcast.name)
    private readonly PodcastModel: Model<PodcastDocument>,
  ) {}

  /**
   * 构建 openTime 查询条件
   * @returns 返回 MongoDB 查询条件
   */
  private buildOpenTimeFilter(openTime: DateTimeRange): any {
    const queryStartMinutes = timeStringToMinutes(openTime.start);
    const queryEndMinutes = timeStringToMinutes(openTime.end);
    const isQueryCrossMidnight = queryEndMinutes < queryStartMinutes;

    const baseCondition = {
      "settings.openTime.startMinutes": { $exists: true },
      "settings.openTime.endMinutes": { $exists: true },
    };

    if (isQueryCrossMidnight) {
      // 跨午夜查询：查询时间跨越午夜
      return {
        ...baseCondition,
        $or: [
          // 文档不跨午夜，与晚上部分重叠 [queryStart, 1440]
          {
            $expr: {
              $lte: [
                "$settings.openTime.startMinutes",
                "$settings.openTime.endMinutes",
              ],
            },
            "settings.openTime.endMinutes": { $gte: queryStartMinutes },
          },
          // 文档不跨午夜，与凌晨部分重叠 [0, queryEnd]
          {
            $expr: {
              $lte: [
                "$settings.openTime.startMinutes",
                "$settings.openTime.endMinutes",
              ],
            },
            "settings.openTime.startMinutes": { $lte: queryEndMinutes },
          },
          // 文档跨午夜（与跨午夜查询必然重叠）
          {
            $expr: {
              $gt: [
                "$settings.openTime.startMinutes",
                "$settings.openTime.endMinutes",
              ],
            },
          },
        ],
      };
    } else {
      // 不跨午夜
      return {
        ...baseCondition,
        "settings.openTime.startMinutes": { $lte: queryEndMinutes },
        "settings.openTime.endMinutes": { $gte: queryStartMinutes },
      };
    }
  }

  /**
   * 处理 openTime 的分钟数计算
   * @returns 返回处理后的 DTO
   */
  private processOpenTimeMinutes<T extends CreatePodcastDto | UpdatePodcastDto>(
    dto: T,
  ): T {
    if (dto.settings?.openTime) {
      const openTime = dto.settings.openTime;
      openTime.startMinutes = timeStringToMinutes(openTime.start);
      openTime.endMinutes = timeStringToMinutes(openTime.end);
    }
    return dto;
  }

  /**
   * 合并 openTime 查询条件到 filter
   * @returns 返回合并后的 filter
   */
  private mergeOpenTimeFilter(filter: any, openTime?: DateTimeRange): any {
    if (!openTime) return filter;

    const openTimeFilter = this.buildOpenTimeFilter(openTime);

    // 使用 $and 安全合并，避免字段冲突
    if (filter.$and) {
      filter.$and.push(openTimeFilter);
    } else if (Object.keys(filter).length > 0) {
      // 如果 filter 有内容但没有 $and，创建 $and 数组
      filter.$and = [openTimeFilter];
    } else {
      // filter 为空时直接赋值
      Object.assign(filter, openTimeFilter);
    }

    return filter;
  }

  /**
   * 构建播客聚合管道的公共部分
   */
  private buildPodcastPipeline(query: ListPodcastQuery) {
    const { openTime, ...rest } = query;
    const { filter } = buildMongooseQuery(changeDto(rest));
    const { search, ...otherFilters } = filter as any;

    const mergedFilter = this.mergeOpenTimeFilter(
      { ...otherFilters },
      openTime,
    );

    // 组合 $match 条件
    const matchStage: any = {
      ...mergedFilter,
      // search参数: 在title和tunedLLM.name中OR搜索
      ...(search
        ? {
            $or: [
              {
                title:
                  search instanceof RegExp
                    ? { $regex: search }
                    : { $regex: search, $options: "i" },
              },
              {
                "tunedLLM.name":
                  search instanceof RegExp
                    ? { $regex: search }
                    : { $regex: search, $options: "i" },
              },
            ],
          }
        : {}),
    };

    return [
      {
        $lookup: {
          from: "tunedllms",
          let: { tunedLLMId: { $toObjectId: "$tunedLLM" } },
          pipeline: [{ $match: { $expr: { $eq: ["$_id", "$$tunedLLMId"] } } }],
          as: "llm",
        },
      },
      {
        $unwind: { path: "$llm", preserveNullAndEmptyArrays: true },
      },
      { $set: { tunedLLM: "$llm" } },
      { $unset: "llm" },
      {
        $lookup: {
          from: "tunedllms",
          let: { tunedLLMBackupId: { $toObjectId: "$tunedLLMBackup" } },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$tunedLLMBackupId"] } } },
          ],
          as: "llmBackup",
        },
      },
      { $unwind: { path: "$llmBackup", preserveNullAndEmptyArrays: true } },
      { $set: { tunedLLMBackup: "$llmBackup" } },
      { $unset: "llmBackup" },
      { $match: matchStage },
    ];
  }

  async create(createDto: CreatePodcastDto) {
    const dto = this.processOpenTimeMinutes(createDto);
    const labelDto = changeDto(dto);
    const createdPodcast = new this.PodcastModel(labelDto);
    return await createdPodcast.save();
  }

  count(query: ListPodcastQuery): Promise<number> {
    if (query.search) {
      return this.aggregateCount(query);
    }
    const { openTime, ...rest } = query;
    const { filter } = buildMongooseQuery(changeQueryDto(rest));

    const mergedFilter = this.mergeOpenTimeFilter(filter, openTime);

    return this.PodcastModel.countDocuments(mergedFilter).exec();
  }

  async aggregateCount(query: ListPodcastQuery): Promise<number> {
    const pipeline = this.buildPodcastPipeline(query);
    const result = await this.PodcastModel.aggregate([
      ...pipeline,
      { $count: "total" },
    ]).exec();

    return result[0]?.total || 0;
  }

  list(query: ListPodcastQuery): Promise<PodcastDocument[]> {
    const { openTime, ...rest } = query;
    if (query.search) {
      return this.aggregate(query);
    }
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeQueryDto(rest));

    const mergedFilter = this.mergeOpenTimeFilter(filter, openTime);

    return this.PodcastModel.find(mergedFilter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  /**
   * 聚合查询：支持按 tunedLLM 名称与标题模糊查询，同时保留 openTime 过滤、排序与分页
   */
  aggregate(query: ListPodcastQuery): Promise<PodcastDocument[]> {
    const { limit = 1000, sort, offset = 0 } = buildMongooseQuery(query);
    const pipeline = this.buildPodcastPipeline(query);

    return this.PodcastModel.aggregate([
      ...pipeline,
      { $sort: buildSortStage(sort) },
      { $skip: offset },
      { $limit: limit },
      { $addFields: { id: "$_id" } },
      { $unset: ["_id", "__v"] },
    ]).exec();
  }

  get(id: string): Promise<PodcastDocument> {
    return this.PodcastModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdatePodcastDto,
  ): Promise<PodcastDocument> {
    const dto = this.processOpenTimeMinutes(updateDto);
    const updateQuery = { $set: changeDto(dto) };
    if (updateDto.tunedLLMBackup === null) {
      updateQuery["$unset"] = { tunedLLMBackup: "" };
      delete (updateQuery.$set as any).tunedLLMBackup;
    }
    return await this.PodcastModel.findByIdAndUpdate(id, updateQuery, {
      new: true,
    }).exec();
  }

  async delete(id: string) {
    return await this.PodcastModel.findByIdAndDelete(id).exec();
  }

  /**
   * 交换字段tunedLLMId
   * @param podcastId 播客ID
   * @returns
   */
  async switchTunedLLM(podcastId: string) {
    const podcast = await this.get(podcastId);
    if (!podcast)
      throw new NotFoundException({
        code: errCodes.PODCAST_NOT_FOUND,
        message: `Podcast ${podcastId} not found.`,
        details: [
          {
            field: "podcastId",
            message: `Podcast ${podcastId} not found.`,
          },
        ],
      });

    // 当tunedLLMBackup 为空时不进行操作
    if (!podcast.tunedLLMBackup || podcast.tunedLLMBackup === null) return;

    // 交换模型和备用模型字段
    return this.PodcastModel.findByIdAndUpdate(
      podcastId,
      {
        $set: {
          tunedLLM: podcast.tunedLLMBackup,
          tunedLLMBackup: podcast.tunedLLM,
        },
      },
      { new: true },
    ).exec();
  }
}
