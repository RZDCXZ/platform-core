import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getNamespace, getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import dayjs from "@repo/ts-utils/dayjs";
import { isObjectIdOrHexString, Model } from "mongoose";

import { CharacterService } from "src/character";
import { ChatTopicService } from "src/chat-topic";
import { errCodes } from "src/common";
import { settings } from "src/config";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import {
  UserFigurineToken,
  UserFigurineTokenDocument,
} from "src/user-figurine-token/entities/user-figurine-token.entity";
import { PodcastService } from "src/podcast";
import { VirtualDeviceService } from "src/virtual-device";
import { VoiceService } from "src/voice";

import { AccessPolicyListResult } from "./dto/access-policy-list-result.dto";
import { CreateAccessPolicyDto } from "./dto/create-access-policy.dto";
import { ListAccessPolicyQuery } from "./dto/list-access-policy.dto";
import { UpdateAccessPolicyDto } from "./dto/update-access-policy.dto";
import {
  AccessPolicy,
  AccessPolicyDocument,
  ResourceType,
  ResourceTypeText,
  ScopeLevel,
  ScopeLevelText,
} from "./entities/access-policy.entity";
import { RebuildAccessPoliciesResult } from "./entities/rebuild-access-policies-result.entity";

const buildFiltersQuery = (filters: string) => {
  if (!filters) return {};
  try {
    // mongodb支持的数组查询
    return { filters: JSON.parse(filters) };
  } catch (e) {
    // {filters: 'type:IP'}之类的查询
    return { filters };
  }
};

const buildScopesQuery = (scopes: string[]) => {
  if (!scopes) return {};
  let scopeArray = scopes;
  if (typeof scopes === "string") {
    scopeArray = [scopes as string];
  }
  const orConditions = [];
  scopeArray.forEach((v) => {
    const [scopeLevel, scope] = v.split(":");
    if (scopeLevel && scope) {
      orConditions.push({ $and: [{ scopeLevel }, { scope }] });
    } else if (scope && !scopeLevel) {
      orConditions.push({ scope });
    } else if (!scope && scopeLevel) {
      orConditions.push({ scopeLevel });
    }
  });
  return { $or: orConditions };
};

const changeListQueryDto = (query: ListAccessPolicyQuery) => {
  const { populate, filters, scopes, ...restQuery } = query;
  const {
    limit = 10,
    sort,
    offset = 0,
    filter,
  } = buildMongooseQuery(restQuery);
  const filtersCondition = buildFiltersQuery(filters);
  const scopesCondition = buildScopesQuery(scopes);
  return {
    limit,
    sort,
    offset,
    populate,
    filter: {
      ...filter,
      ...filtersCondition,
      ...scopesCondition,
    },
  };
};

@Injectable()
export class AccessPolicyService {
  constructor(
    @InjectModel(AccessPolicy.name)
    private readonly accessPolicyModel: Model<AccessPolicyDocument>,
    @InjectModel(UserFigurineToken.name)
    private readonly userFigurineTokenModel: Model<UserFigurineTokenDocument>,
    private readonly voiceService: VoiceService,
    private readonly characterService: CharacterService,
    private readonly virtualDeviceService: VirtualDeviceService,
    private readonly chatTopicService: ChatTopicService,
    private readonly podcastService: PodcastService,
  ) {}

  async checkScope(scope: string, scopeLevel: ScopeLevel) {
    switch (scopeLevel) {
      case ScopeLevel.USER_SCOPE: {
        // scopeLevel = namespace时，scope是namespace的key而不是id
        if (isObjectIdOrHexString(scope)) {
          throw new BadRequestException({
            code: errCodes.VALIDATE_FAILED,
            message: "Invalid scope data",
            details: [
              {
                field: "scope",
                message: "scope should not be objectId",
              },
            ],
          });
        }
        const namespace = await getNamespace({
          path: { namespaceIdOrNs: scope },
        });
        if (namespace.response.status !== HttpStatus.OK) {
          throw new NotFoundException({
            code: errCodes.NAMESPACE_NOT_FOUND,
            message: `Scope ${scope} not found.`,
            details: [
              {
                field: "scope",
                message: `Scope ${scope} not found.`,
              },
            ],
          });
        }
        break;
      }
      case ScopeLevel.USER: {
        if (!isObjectIdOrHexString(scope)) {
          throw new BadRequestException({
            code: errCodes.VALIDATE_FAILED,
            message: "Invalid scope data",
            details: [
              {
                field: "scope",
                message: "scope should be objectId",
              },
            ],
          });
        }
        const user = await getUser({
          path: { userId: scope },
        });
        if (user.response.status !== HttpStatus.OK) {
          throw new NotFoundException({
            code: errCodes.USER_NOT_FOUND,
            message: `Scope ${scope} not found.`,
            details: [
              {
                field: "scope",
                message: `Scope ${scope} not found.`,
              },
            ],
          });
        }
        break;
      }
      case ScopeLevel.VIRTUAL_DEVICE: {
        if (!isObjectIdOrHexString(scope)) {
          throw new BadRequestException({
            code: errCodes.VALIDATE_FAILED,
            message: "Invalid scope data",
            details: [
              {
                field: "scope",
                message: "scope should be objectId",
              },
            ],
          });
        }
        const virtualDevice = await this.virtualDeviceService.get(scope);
        if (!virtualDevice) {
          throw new NotFoundException({
            code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
            message: `Scope ${scope} not found.`,
            details: [
              {
                field: "scope",
                message: `Scope ${scope} not found.`,
              },
            ],
          });
        }
        break;
      }
      case ScopeLevel.DEVICE: {
        if (!isObjectIdOrHexString(scope)) {
          throw new BadRequestException({
            code: errCodes.VALIDATE_FAILED,
            message: "Invalid scope data",
            details: [
              {
                field: "scope",
                message: "scope should be objectId",
              },
            ],
          });
        }
        const gear = await getProjectGear({
          path: {
            projectSearchCriteria: `key:${settings.aiot.project.key}`,
            gearSearchCriteria: scope,
          },
        });
        if (gear.response.status !== HttpStatus.OK) {
          throw new NotFoundException({
            code: errCodes.DEVICE_NOT_FOUND,
            message: `Scope ${scope} not found.`,
            details: [
              {
                field: "scope",
                message: `Scope ${scope} not found.`,
              },
            ],
          });
        }
        break;
      }
      case ScopeLevel.CHARACTER: {
        if (!isObjectIdOrHexString(scope)) {
          throw new BadRequestException({
            code: errCodes.VALIDATE_FAILED,
            message: "Invalid scope data",
            details: [
              {
                field: "scope",
                message: "scope should be objectId",
              },
            ],
          });
        }
        const character = await this.characterService.get(scope);
        if (!character) {
          throw new NotFoundException({
            code: errCodes.CHARACTER_NOT_FOUND,
            message: `Scope ${scope} not found.`,
            details: [
              {
                field: "scope",
                message: `Scope ${scope} not found.`,
              },
            ],
          });
        }
        break;
      }
    }
  }

  /**
   * 校验资源并返回资源名称和过滤条件
   * @param resourceType 资源类型
   * @param resourceId 资源id
   * @returns 资源名称，资源的过滤条件
   */
  async checkResource(
    resourceType: ResourceType,
    resourceId: string,
  ): Promise<{ resourceName: string; filters?: string[] }> {
    if (
      resourceType === ResourceType.CHARACTER ||
      resourceType === ResourceType.CHARACTER_FIGURINE
    ) {
      const character = await this.characterService.get(resourceId);
      if (!character) {
        throw new NotFoundException({
          code: errCodes.CHARACTER_NOT_FOUND,
          message: `Character ${resourceId} not found.`,
          details: [
            {
              field: "resource",
              message: `Character ${resourceId} not found.`,
            },
          ],
        });
      }
      const filters = [`type:${character.type}`].concat(
        character.tags.map((v) => `tagId:${v.id}`),
      );
      return {
        resourceName: character.name,
        filters,
      };
    } else if (resourceType === ResourceType.VOICE) {
      const voice = await this.voiceService.get(resourceId);
      if (!voice) {
        throw new NotFoundException({
          code: errCodes.VOICE_NOT_FOUND,
          message: `Voice ${resourceId} not found.`,
          details: [
            {
              field: "resource",
              message: `Voice ${resourceId} not found.`,
            },
          ],
        });
      }
      return { resourceName: voice.name };
    } else if (resourceType === ResourceType.CHAT_TOPIC) {
      const chatTopic = await this.chatTopicService.get(resourceId);
      if (!chatTopic) {
        throw new NotFoundException({
          code: errCodes.CHAT_TOPIC_NOT_FOUND,
          message: `ChatTopic ${resourceId} not found.`,
          details: [
            {
              field: "resource",
              message: `ChatTopic ${resourceId} not found.`,
            },
          ],
        });
      }
      return { resourceName: chatTopic.title };
    } else if (resourceType === ResourceType.PODCAST) {
      const podcast = await this.podcastService.get(resourceId);
      if (!podcast) {
        throw new NotFoundException({
          code: errCodes.PODCAST_NOT_FOUND,
          message: `Podcast ${resourceId} not found.`,
          details: [
            {
              field: "resource",
              message: `Podcast ${resourceId} not found.`,
            },
          ],
        });
      }
      return { resourceName: podcast.title };
    }
  }

  /**
   * 获取资源信息，资源不存在时返回 null
   * @private
   */
  private async getResourceInfo(
    resourceType: ResourceType,
    resourceId: string,
  ): Promise<{ resourceName: string; filters?: string[] } | null> {
    try {
      return await this.checkResource(resourceType, resourceId);
    } catch {
      return null;
    }
  }

  generateDisplayName(
    scopeLevel: ScopeLevel,
    scope: string,
    resourceType: ResourceType,
    resource: string,
  ) {
    const scopeLevelText = ScopeLevelText[scopeLevel];
    const resourceTypeText = ResourceTypeText[resourceType];
    return `${scopeLevelText} ${scope} 的 ${resourceTypeText} ${resource} 的访问策略`;
  }

  async create(createDto: CreateAccessPolicyDto) {
    const [{ resourceName, filters }] = await Promise.all([
      this.checkResource(createDto.resourceType, createDto.resource),
      this.checkScope(createDto.scope, createDto.scopeLevel),
    ]);
    // auto display name
    if (!createDto.displayName) {
      createDto.displayName = this.generateDisplayName(
        createDto.scopeLevel,
        createDto.scope,
        createDto.resourceType,
        createDto.resource,
      );
    }

    // auto title
    if (!createDto.title) {
      createDto.title = resourceName;
    }

    const createdAccessPolicy = new this.accessPolicyModel({
      ...createDto,
      filters,
    });

    return await createdAccessPolicy.save();
  }

  count(query: ListAccessPolicyQuery): Promise<number> {
    const { filter } = changeListQueryDto(query);
    return this.accessPolicyModel.countDocuments(filter).exec();
  }

  async list(query: ListAccessPolicyQuery): Promise<AccessPolicyListResult[]> {
    const { limit, sort, offset, filter, populate } = changeListQueryDto(query);
    const result = await this.accessPolicyModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();

    if (Boolean(populate)) {
      const voiceIds = [];
      const characterIds = [];
      const chatTopicIds = [];
      const podcastIds = [];
      result.forEach((v) => {
        if (v.resourceType === ResourceType.VOICE) {
          voiceIds.push(v.resource);
        } else if (
          v.resourceType === ResourceType.CHARACTER ||
          v.resourceType === ResourceType.CHARACTER_FIGURINE
        ) {
          characterIds.push(v.resource);
        } else if (v.resourceType === ResourceType.CHAT_TOPIC) {
          chatTopicIds.push(v.resource);
        } else if (v.resourceType === ResourceType.PODCAST) {
          podcastIds.push(v.resource);
        }
      });
      const [voices, characters, chatTopics, podcasts] = await Promise.all([
        this.voiceService.list({
          id: voiceIds,
          _limit: voiceIds.length,
        }),
        this.characterService.list({
          id: characterIds,
          _limit: characterIds.length,
        }),
        this.chatTopicService.list({
          id: chatTopicIds,
          _limit: chatTopicIds.length,
        }),
        this.podcastService.list({
          id: podcastIds,
          _limit: podcastIds.length,
        }),
      ]);

      return result.map<AccessPolicyListResult>((v) => {
        const res: AccessPolicyListResult = v.toObject();
        if (v.resourceType === ResourceType.VOICE) {
          res.voice = voices.find((voice) => String(voice.id) === v.resource);
        } else if (
          v.resourceType === ResourceType.CHARACTER ||
          v.resourceType === ResourceType.CHARACTER_FIGURINE
        ) {
          const character = characters.find(
            (character) => character.id === v.resource,
          );

          res.character = character;
        } else if (v.resourceType === ResourceType.CHAT_TOPIC) {
          const chatTopic = chatTopics.find(
            (chatTopic) => chatTopic.id === v.resource,
          );

          res.chatTopic = chatTopic;
        } else if (v.resourceType === ResourceType.PODCAST) {
          const podcast = podcasts.find((podcast) => podcast.id === v.resource);
          res.podcast = podcast;
        }
        return res;
      });
    }
    return result;
  }

  get(id: string): Promise<AccessPolicyDocument> {
    return this.accessPolicyModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateAccessPolicyDto,
  ): Promise<AccessPolicyDocument> {
    const accessPolicy = await this.accessPolicyModel.findById(id).exec();

    if (!accessPolicy) {
      throw new NotFoundException({
        code: errCodes.ACCESS_POLICY_NOT_FOUND,
        message: `AccessPolicy ${id} not found.`,
        details: [
          {
            field: "accessPolicyId",
            message: `AccessPolicy ${id} not found.`,
          },
        ],
      });
    }

    const resourceType = updateDto.resourceType || accessPolicy.resourceType;
    const resource = updateDto.resource || accessPolicy.resource;
    const scope = updateDto.scope || accessPolicy.scope;
    const scopeLevel = updateDto.scopeLevel || accessPolicy.scopeLevel;
    const [{ resourceName, filters }] = await Promise.all([
      this.checkResource(resourceType, resource),
      this.checkScope(scope, scopeLevel),
    ]);

    // displayName 为空的时候自动生成
    if (updateDto.displayName === "") {
      const scopeLevel = updateDto.scopeLevel || accessPolicy.scopeLevel;
      const scope = updateDto.scope || accessPolicy.scope;
      const resourceType = updateDto.resourceType || accessPolicy.resourceType;
      const resource = updateDto.resource || accessPolicy.resource;

      updateDto.displayName = this.generateDisplayName(
        scopeLevel,
        scope,
        resourceType,
        resource,
      );
    }

    // titile 为空的时候自动生成
    if (updateDto.title === "") {
      updateDto.title = resourceName;
    }

    return this.accessPolicyModel
      .findByIdAndUpdate(
        id,
        {
          ...updateDto,
          filters,
        },
        { new: true },
      )
      .exec();
  }

  delete(id: string) {
    return this.accessPolicyModel.findByIdAndDelete(id).exec();
  }

  async sync(id: string) {
    const accessPolicy = await this.accessPolicyModel.findById(id).exec();

    if (!accessPolicy) {
      throw new NotFoundException({
        code: errCodes.ACCESS_POLICY_NOT_FOUND,
        message: `AccessPolicy ${id} not found.`,
        details: [
          {
            field: "accessPolicyId",
            message: `AccessPolicy ${id} not found.`,
          },
        ],
      });
    }

    const { resource, resourceType } = accessPolicy;
    const resourceInfo = await this.getResourceInfo(resourceType, resource);

    // 如果资源不存在，删除访问策略
    if (!resourceInfo) {
      await this.accessPolicyModel.findByIdAndDelete(id).exec();
      return null;
    }

    // 如果资源存在，更新访问策略
    const { resourceName, filters } = resourceInfo;
    return this.accessPolicyModel
      .findByIdAndUpdate(
        id,
        {
          $set: {
            filters,
            title: resourceName,
          },
        },
        { new: true },
      )
      .exec();
  }

  async rebuildFromUFT(uid: string): Promise<RebuildAccessPoliciesResult> {
    // 1. 校验用户是否存在
    try {
      await getUser({ path: { userId: uid } });
    } catch {
      throw new NotFoundException({
        code: errCodes.USER_NOT_FOUND,
        message: `User ${uid} not found.`,
        details: [
          {
            field: "uid",
            message: `User ${uid} not found.`,
          },
        ],
      });
    }

    // 2. 删除原有 access policies
    await this.accessPolicyModel.deleteMany({
      scope: uid,
      scopeLevel: ScopeLevel.USER,
      resourceType: ResourceType.CHARACTER,
    });

    // 3. 聚合出角色列表（UFT → Figurine → Character）
    const characters = await this.userFigurineTokenModel
      .aggregate([
        {
          $match: {
            owner: uid,
          },
        },
        {
          $lookup: {
            from: "figurines",
            localField: "figurine",
            foreignField: "_id",
            as: "figurineData",
          },
        },
        { $unwind: "$figurineData" },
        {
          $lookup: {
            from: "characters",
            localField: "figurineData.character",
            foreignField: "_id",
            as: "characterData",
          },
        },
        { $unwind: "$characterData" },
        {
          $group: {
            _id: "$characterData._id",
            character: { $first: "$characterData" }, // 聚合角色数据（完整信息）
          },
        },
      ])
      .exec();

    if (characters.length === 0) {
      return { count: 0 };
    }

    // 4. 构造并批量插入 access policies

    const ops = characters.map((item, index) => ({
      updateOne: {
        filter: {
          scope: uid,
          scopeLevel: ScopeLevel.USER,
          resourceType: ResourceType.CHARACTER,
          resource: item.character._id,
        },
        update: {
          $setOnInsert: {
            scope: uid,
            scopeLevel: ScopeLevel.USER,
            resourceType: ResourceType.CHARACTER,
            resource: item.character._id,
            displayOrder: dayjs().unix() + index,
            displayName: this.generateDisplayName(
              ScopeLevel.USER,
              uid,
              ResourceType.CHARACTER,
              item.character._id,
            ),
            filters: [`type:${item.character.type}`].concat(
              item.character.tags?.map((v) => `tagId:${v}`) || [],
            ),
            title: item.character.name,
          },
        },
        upsert: true,
      },
    }));

    await this.accessPolicyModel.bulkWrite(ops, { ordered: false });
    return { count: ops.length };
  }
}
