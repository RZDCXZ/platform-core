import {
  Inject,
  Injectable,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { plainToInstance } from "class-transformer";
import { Model } from "mongoose";
import { RedisClientType } from "redis";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { AgentStateDto } from "./dto/agent-state.dto";
import { CreateAgentDto } from "./dto/create-agent.dto";
import { ListAgentQuery } from "./dto/list-agent.dto";
import { UpdateAgentDto } from "./dto/update-agent.dto";
import { AgentState } from "./entities/agent-state.entity";
import { Agent, AgentDocument } from "./entities/agent.entity";

function wrapFilter(projectId: string, filter: any) {
  return {
    ...filter,
    projectId,
  };
}

@Injectable()
export class AgentService {
  constructor(
    @InjectModel(Agent.name) private readonly agentModel: Model<AgentDocument>,
    @Inject("REDIS_CLIENT") private readonly redisClient: RedisClientType,
  ) {}

  private getRedisKey(agentId: string) {
    return `agentState:${agentId}`;
  }

  async create(
    projectId: string,
    createBy: string,
    createDto: CreateAgentDto,
  ): Promise<AgentDocument> {
    const { gearId, ...rest } = createDto;
    const createdAgent = new this.agentModel({
      gearId,
      projectId,
      createBy,
      ...rest,
    });
    return createdAgent.save();
  }

  count(projectId: string, query: ListAgentQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.agentModel.countDocuments(wrapFilter(projectId, filter)).exec();
  }

  async list(
    projectId: string,
    query: ListAgentQuery,
  ): Promise<AgentDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.agentModel
      .find(wrapFilter(projectId, filter))
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<AgentDocument> {
    return this.agentModel.findById(id).exec();
  }

  async update(id: string, updateDto: UpdateAgentDto): Promise<AgentDocument> {
    const { updateAt_lte, ...rest } = updateDto;
    if (!updateAt_lte) {
      return this.agentModel.findByIdAndUpdate(id, rest, { new: true }).exec();
    }
    const v = await this.agentModel
      .findOneAndUpdate(
        {
          _id: id,
          updateAt: { $lte: updateAt_lte },
        },
        rest,
        {
          new: true,
        },
      )
      .exec();
    if (!v) {
      throw new PreconditionFailedException({
        code: errCodes.VERSION_NOT_MATCH,
        message: `Agent ${id} is stale`,
      });
    }
    return v;
  }

  upsert(projectId: string, createBy: string, dto: CreateAgentDto) {
    const { gearId, ...rest } = dto;
    return this.agentModel
      .findOneAndUpdate(
        {
          projectId,
          gearId,
        },
        {
          ...rest,
          $setOnInsert: {
            projectId,
            gearId,
            createBy,
          },
        },
        {
          upsert: true,
          new: true,
        },
      )
      .exec();
  }

  delete(id: string) {
    return this.agentModel.findByIdAndDelete(id).exec();
  }

  async saveAgentState(
    agentId: string,
    dto: AgentStateDto,
  ): Promise<AgentState> {
    const agentState = await this.getAgentState(agentId);
    const newState = {
      ...agentState,
      ...dto,
    };
    await this.redisClient.set(
      this.getRedisKey(agentId),
      JSON.stringify(newState),
      {
        EX: settings.agent.stateExpiresIn,
      },
    );
    return newState;
  }

  async getAgentState(agentId: string): Promise<AgentState> {
    const agentState = await this.redisClient.get(this.getRedisKey(agentId));
    if (!agentState) {
      return null;
    }
    return plainToInstance(AgentState, JSON.parse(agentState), {
      ignoreDecorators: true,
    });
  }
}
