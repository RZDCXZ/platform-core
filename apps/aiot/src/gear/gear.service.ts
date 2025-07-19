import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { plainToInstance } from "class-transformer";
import { isValidObjectId, Model } from "mongoose";
import { RedisClientType } from "redis";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CountGearsQuery } from "./dto/count-gears.dto";
import { CreateGearDto } from "./dto/create-gear.dto";
import { GearStateDto } from "./dto/gear-state.dto";
import { GearStatsDto } from "./dto/gear-stats.dto";
import { ListGearsQuery } from "./dto/list-gears.dto";
import { UpdateGearDto } from "./dto/update-gear.dto";
import { GearCountByScopeResult } from "./entities/gear-count-by-scope-result.entity";
import { GearStateResult } from "./entities/gear-state-result.entity";
import { GearState } from "./entities/gear-state.entity";
import { GearStats } from "./entities/gear-stats.entity";
import { Gear, GearDocument } from "./entities/gear.entity";

function wrapFilter(projectId: string, filter: any) {
  return {
    ...filter,
    projectId,
  };
}

function getRedisKey(gearId: string) {
  return `gearState:${gearId}`;
}

export function mergeState(dst: GearState, src: GearStateDto): GearState {
  // version 版本不匹配，当下仅处理 version 为 1 的情况
  if (src.v !== 1) {
    return dst;
  }
  // 上报时间早于已经处理的消息 (避免 mqtt 队列出现乱序)
  if (!(src.t > (dst.time ?? 0))) {
    return dst;
  }
  // 状态更新时间早于已经处理的消息
  if (!((src.ut ?? 0) > (dst.update_at ?? 0))) {
    return dst;
  }
  dst["state"] = src["s"] || undefined;
  dst["time"] = src["t"] || undefined;
  dst["update_at"] = src["ut"] || undefined;
  return dst;
}

export function mergeStats(dst: GearStats, src: GearStatsDto): GearStats {
  // version 版本不匹配，当下仅处理 version 为 1 的情况
  if (src.version !== 1) {
    return dst;
  }
  if (!(src.time > (dst.time ?? 0))) {
    return dst;
  }
  dst.time = src.time;
  for (const key in src) {
    if (key == "version") {
      continue;
    }
    if (!(key in dst)) {
      dst[key] = src[key];
      continue;
    }
    if (key == "last_reset_at") {
      if ((src[key] ?? 0) > (dst[key] ?? 0)) {
        dst[key] = src[key];
      }
      continue;
    }
    const shouldUpdate =
      (src[key]?.update_at ?? 0) >= (dst[key]?.update_at ?? 0);
    const isInvalid = (dst[key]?.update_at ?? 0) > Date.now() + 10 * 60 * 1000;
    if (shouldUpdate || isInvalid) {
      dst[key] = src[key];
    }
  }
  return dst;
}

const mqttScope = settings.mqtt.prefix;

@Injectable()
export class GearService {
  constructor(
    @InjectModel(Gear.name) private readonly gearModel: Model<GearDocument>,
    @Inject("REDIS_CLIENT") private readonly redisClient: RedisClientType,
  ) {}

  async create(projectId: string, createBy: string, createDto: CreateGearDto) {
    if (createDto.bindTo) {
      try {
        const result = await getUser({
          path: {
            userId: createDto.bindTo,
          },
        });
        if (result.data && result.data.scope) {
          createDto.userScope = result.data.scope;
        }
      } catch (e) {
        console.error(`fail to get user ${createDto.bindTo}`, e);
      }
    }
    const createdGear = new this.gearModel({
      ...createDto,
      projectId,
      createBy,
    });
    return createdGear.save();
  }

  count(projectId: string, query: ListGearsQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.gearModel.countDocuments(wrapFilter(projectId, filter)).exec();
  }

  /**
   * Count gears grouped by userScope within a project based on provided filters
   * @param projectId - ID of the project
   * @param query - Filtering and pagination parameters
   * @returns Array of GearCountByScopeResult
   */
  async countGearsByScope(
    projectId: string,
    query: CountGearsQuery,
  ): Promise<GearCountByScopeResult[]> {
    const { filter } = buildMongooseQuery(query);
    const matchFilter = wrapFilter(projectId, filter);

    const aggregationPipeline = [
      { $match: matchFilter },
      {
        $group: {
          _id: "$userScope",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          userScope: "$_id",
          count: 1,
          _id: 0,
        },
      },
    ];

    const result = await this.gearModel
      .aggregate<GearCountByScopeResult>(aggregationPipeline)
      .exec();

    return result;
  }

  async list(
    projectId: string,
    query: ListGearsQuery,
  ): Promise<GearDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.gearModel
      .find(wrapFilter(projectId, filter))
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<GearDocument> {
    return this.gearModel.findById(id).exec();
  }

  getBySearchCriteria(
    projectId: string,
    searchCriteria: string,
  ): Promise<GearDocument | null> {
    if (isValidObjectId(searchCriteria)) {
      return this.gearModel.findById(searchCriteria).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.gearModel
          .findOne({
            projectId,
            ...query,
          })
          .exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  async update(id: string, updateDto: UpdateGearDto): Promise<GearDocument> {
    const updateOperations: any = {};

    const fieldsToSet = { ...updateDto };
    delete fieldsToSet.userScope; // We'll handle userScope separately

    if (updateDto.bindTo) {
      try {
        const result = await getUser({
          path: {
            userId: updateDto.bindTo,
          },
        });
        if (result.data && result.data.scope) {
          fieldsToSet.userScope = result.data.scope;
        }
      } catch (e) {
        console.error(`Fail to get user ${updateDto.bindTo}`, e);
      }
    } else if (Object.keys(updateDto).includes("bindTo")) {
      updateOperations.$unset = { userScope: "" };
    }

    if (Object.keys(fieldsToSet).length > 0) {
      updateOperations.$set = fieldsToSet;
    }

    return this.gearModel
      .findByIdAndUpdate(id, updateOperations, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.gearModel.findByIdAndDelete(id).exec();
  }

  buildAcl(id: string, projectShortId: string) {
    return {
      pub: [
        `${mqttScope}${projectShortId}/device/${id}/input_audio_stream`,
        `${mqttScope}${projectShortId}/device/${id}/stats`,
        `${mqttScope}${projectShortId}/device/${id}/state`,
      ],
      sub: [
        `${mqttScope}${projectShortId}/device/${id}/output_audio_stream`,
        `${mqttScope}${projectShortId}/device/${id}/command`,
      ],
    };
  }

  async saveGearState(
    gearId: string,
    dto: GearStateDto,
  ): Promise<GearStateResult> {
    if (dto.v !== 1) {
      throw new BadRequestException({
        code: errCodes.VERSION_NOT_MATCH,
        message: "VERSION NOT MATCH.",
        details: [
          {
            message: `Version ${dto.v} not match.`,
            field: "v",
          },
        ],
      });
    }
    const result = await this.getGearStateResult(gearId);
    const gearState = mergeState(result?.state || {}, dto);
    return this.saveGearStateResult(gearId, {
      state: gearState || undefined,
      stats: result?.stats || undefined,
    });
  }

  async saveGearStats(
    gearId: string,
    dto: GearStatsDto,
  ): Promise<GearStateResult> {
    if (dto.version !== 1) {
      throw new BadRequestException({
        code: errCodes.VERSION_NOT_MATCH,
        message: "VERSION NOT MATCH.",
        details: [
          {
            message: `Version ${dto.version} not match.`,
            field: "version",
          },
        ],
      });
    }
    const result = await this.getGearStateResult(gearId);
    const gearStats = mergeStats(result?.stats || {}, dto);
    return this.saveGearStateResult(gearId, {
      state: result?.state || undefined,
      stats: gearStats || undefined,
    });
  }

  async getGearStateResult(gearId: string): Promise<GearStateResult> {
    const state = await this.redisClient.get(getRedisKey(gearId));
    return state ? plainToInstance(GearStateResult, JSON.parse(state)) : {};
  }

  async saveGearStateResult(
    gearId: string,
    result: GearStateResult,
  ): Promise<GearStateResult> {
    await this.redisClient.set(getRedisKey(gearId), JSON.stringify(result), {
      EX: settings.gear.stateExpiresIn,
    });
    return result;
  }

  async updateConnectState(
    gearId: string,
    ip: string,
    ts: number,
  ): Promise<void> {
    const date = new Date(ts);
    await this.gearModel.updateOne({ _id: gearId }, [
      {
        $set: {
          firstSeenIp: {
            $ifNull: ["$firstSeenIp", ip],
          },
          firstSeenAt: {
            $ifNull: ["$firstSeenAt", date],
          },
          lastSeenIp: ip,
          lastSeenAt: date,
        },
      },
    ]);
  }
}
