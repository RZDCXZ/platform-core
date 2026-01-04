import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getNamespace, getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  forwardRef,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isObjectIdOrHexString, Model } from "mongoose";
import { RedisClientType } from "redis";

import { AlbumService } from "src/album";
import { AudioTrackService } from "src/audio-track";
import { CharacterService } from "src/character";
import { ChatTopicService } from "src/chat-topic";
import { errCodes } from "src/common";
import { settings } from "src/config";
import { dayjs } from "src/lib/dayjs";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { PodcastService } from "src/podcast";
import {
  UserFigurineToken,
  UserFigurineTokenDocument,
} from "src/user-figurine-token/entities/user-figurine-token.entity";
import { VirtualDeviceService } from "src/virtual-device";
import { VoiceService } from "src/voice";

import { AccessPolicyListResult } from "./dto/access-policy-list-result.dto";
import { AccessPolicyResult } from "./dto/access-policy-result.dto";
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

const buildResourcesQuery = (resources: string[]) => {
  if (!resources) return {};
  let resourceArray = resources;
  if (typeof resources === "string") {
    resourceArray = [resources as string];
  }
  const orConditions = [];
  resourceArray.forEach((v) => {
    const [resourceType, resource] = v.split(":");
    if (resourceType && resource) {
      orConditions.push({ $and: [{ resourceType }, { resource }] });
    } else if (resource && !resourceType) {
      orConditions.push({ resource });
    } else if (!resource && resourceType) {
      orConditions.push({ resourceType });
    }
  });
  return { $or: orConditions };
};

const changeListQueryDto = (query: ListAccessPolicyQuery) => {
  const { populate, filters, scopes, resources, ...restQuery } = query;
  const {
    limit = 10,
    sort,
    offset = 0,
    filter,
  } = buildMongooseQuery(restQuery);
  const filtersCondition = buildFiltersQuery(filters);
  const scopesCondition = buildScopesQuery(scopes);
  const resourcesCondition = buildResourcesQuery(resources);

  // 收集所有非空条件
  const conditions = [];
  if (Object.keys(filter).length > 0) {
    conditions.push(filter);
  }
  if (Object.keys(filtersCondition).length > 0) {
    conditions.push(filtersCondition);
  }
  if (Object.keys(scopesCondition).length > 0) {
    conditions.push(scopesCondition);
  }
  if (Object.keys(resourcesCondition).length > 0) {
    conditions.push(resourcesCondition);
  }

  // 如果有多个条件，用 $and 包装；如果只有一个，直接使用；如果没有，返回空对象
  let finalFilter = {};
  if (conditions.length > 1) {
    finalFilter = { $and: conditions };
  } else if (conditions.length === 1) {
    finalFilter = conditions[0];
  }

  return {
    limit,
    sort,
    offset,
    populate,
    filter: finalFilter,
  };
};

type ResourceInfo<T = any> = {
  resourceName: string;
  filters?: string[];
  resource: T;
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
    private readonly audioTrackService: AudioTrackService,
    @Inject(forwardRef(() => AlbumService))
    private readonly albumService: AlbumService,
    @Inject("REDIS_CLIENT") private readonly redisClient: RedisClientType,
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
      case ScopeLevel.ALBUM: {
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
        const album = await this.albumService.get(scope);
        if (!album) {
          throw new NotFoundException({
            code: errCodes.ALBUM_NOT_FOUND,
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
   * @returns 资源名称，资源的过滤条件，以及完整的资源对象
   */
  async checkResource(
    resourceType: ResourceType,
    resourceId: string,
  ): Promise<ResourceInfo> {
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
        resource: character,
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
      return { resourceName: voice.name, resource: voice };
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
      return { resourceName: chatTopic.title, resource: chatTopic };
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
      return { resourceName: podcast.title, resource: podcast };
    } else if (resourceType === ResourceType.AUDIO_TRACK) {
      const audioTrack = await this.audioTrackService.get(resourceId);
      if (!audioTrack) {
        throw new NotFoundException({
          code: errCodes.AUDIO_TRACK_NOT_FOUND,
          message: `AudioTrack ${resourceId} not found.`,
          details: [
            {
              field: "resource",
              message: `AudioTrack ${resourceId} not found.`,
            },
          ],
        });
      }
      return { resourceName: audioTrack.title, resource: audioTrack };
    } else if (resourceType === ResourceType.ALBUM) {
      const album = await this.albumService.get(resourceId);
      if (!album) {
        throw new NotFoundException({
          code: errCodes.ALBUM_NOT_FOUND,
          message: `Album ${resourceId} not found.`,
          details: [
            {
              field: "resource",
              message: `Album ${resourceId} not found.`,
            },
          ],
        });
      }
      return { resourceName: album.title, resource: album };
    }
  }

  /**
   * 获取资源信息，资源不存在时返回 null
   * @private
   */
  private async getResourceInfo(
    resourceType: ResourceType,
    resourceId: string,
  ): Promise<ResourceInfo | null> {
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

  private buildAccessPolicyResult(
    accessPolicy: AccessPolicyDocument,
    resource?: any,
  ): AccessPolicyResult {
    const result = accessPolicy.toObject() as AccessPolicyResult;
    if (!resource) {
      return result;
    }
    switch (accessPolicy.resourceType) {
      case ResourceType.VOICE:
        result.voice = resource;
        break;
      case ResourceType.CHARACTER:
      case ResourceType.CHARACTER_FIGURINE:
        result.character = resource;
        break;
      case ResourceType.CHAT_TOPIC:
        result.chatTopic = resource;
        break;
      case ResourceType.PODCAST:
        result.podcast = resource;
        break;
      case ResourceType.AUDIO_TRACK:
        result.audioTrack = resource;
        break;
      case ResourceType.ALBUM:
        result.album = resource;
        break;
      default:
        break;
    }
    return result;
  }

  private async setAccessPolicyCache(accessPolicy: AccessPolicyDocument) {
    console.warn("设置访问策略缓存:", accessPolicy);

    const supportedResourceTypes = [
      ResourceType.ALBUM,
      ResourceType.CHAT_TOPIC,
      ResourceType.PODCAST,
      ResourceType.VOICE,
    ];
    const isSupportedResourceType = supportedResourceTypes.includes(
      accessPolicy.resourceType,
    );

    if (settings.accessPolicyCache.enabled && isSupportedResourceType) {
      let cacheKeyPrefix: string | undefined;

      switch (accessPolicy.scopeLevel) {
        case ScopeLevel.CHARACTER:
          cacheKeyPrefix = settings.accessPolicyCache.cacheKeys.character;
          break;
        case ScopeLevel.DEVICE_SERIES_CODE:
          cacheKeyPrefix =
            settings.accessPolicyCache.cacheKeys.deviceSeriesCode;
          break;
        case ScopeLevel.USER_SCOPE:
          cacheKeyPrefix = settings.accessPolicyCache.cacheKeys.userScope;
          break;
        case ScopeLevel.USER:
          cacheKeyPrefix = settings.accessPolicyCache.cacheKeys.user;
          break;
        case ScopeLevel.VIRTUAL_DEVICE:
          cacheKeyPrefix = settings.accessPolicyCache.cacheKeys.virtualDevice;
          break;
        case ScopeLevel.DEVICE:
          cacheKeyPrefix = settings.accessPolicyCache.cacheKeys.device;
          break;
      }

      if (cacheKeyPrefix) {
        const cacheKey = `${cacheKeyPrefix}${accessPolicy.scope}`;
        console.warn("设置访问策略缓存, key:", cacheKey);
        await this.redisClient.del(cacheKey);
      }
    }
  }

  async create(createDto: CreateAccessPolicyDto): Promise<AccessPolicyResult> {
    const [resourceInfo] = await Promise.all([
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
      createDto.title = resourceInfo.resourceName;
    }

    const createdAccessPolicy = new this.accessPolicyModel({
      ...createDto,
      filters: resourceInfo.filters,
    });

    const savedAccessPolicy = await createdAccessPolicy.save();
    await this.setAccessPolicyCache(savedAccessPolicy);
    return this.buildAccessPolicyResult(
      savedAccessPolicy,
      resourceInfo.resource,
    );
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
      const audioTrackIds = [];
      const albumIds = [];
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
        } else if (v.resourceType === ResourceType.AUDIO_TRACK) {
          audioTrackIds.push(v.resource);
        } else if (v.resourceType === ResourceType.ALBUM) {
          albumIds.push(v.resource);
        }
      });
      const [voices, characters, chatTopics, podcasts, audioTracks, albums] =
        await Promise.all([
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
          this.audioTrackService.list({
            id: audioTrackIds,
            _limit: audioTrackIds.length,
          }),
          this.albumService.list({
            id: albumIds,
            _limit: albumIds.length,
          }),
        ]);

      return result.map<AccessPolicyListResult>((v) => {
        let resource: any;
        if (v.resourceType === ResourceType.VOICE) {
          resource = voices.find((voice) => String(voice.id) === v.resource);
        } else if (
          v.resourceType === ResourceType.CHARACTER ||
          v.resourceType === ResourceType.CHARACTER_FIGURINE
        ) {
          resource = characters.find(
            (character) => character.id === v.resource,
          );
        } else if (v.resourceType === ResourceType.CHAT_TOPIC) {
          resource = chatTopics.find(
            (chatTopic) => chatTopic.id === v.resource,
          );
        } else if (v.resourceType === ResourceType.PODCAST) {
          resource = podcasts.find((podcast) => podcast.id === v.resource);
        } else if (v.resourceType === ResourceType.AUDIO_TRACK) {
          resource = audioTracks.find((track) => track.id === v.resource);
        } else if (v.resourceType === ResourceType.ALBUM) {
          resource = albums.find((album) => album.id === v.resource);
        }
        return this.buildAccessPolicyResult(v, resource);
      });
    }
    return result.map<AccessPolicyListResult>((v) =>
      this.buildAccessPolicyResult(v),
    );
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
    const updatedAccessPolicy = await this.accessPolicyModel
      .findByIdAndUpdate(
        id,
        {
          ...updateDto,
          filters,
        },
        { new: true },
      )
      .exec();
    await this.setAccessPolicyCache(updatedAccessPolicy);
    return updatedAccessPolicy;
  }

  async delete(id: string) {
    const deleted = await this.accessPolicyModel.findByIdAndDelete(id).exec();
    if (deleted) {
      const dummyAccessPolicy = new this.accessPolicyModel({
        scopeLevel: deleted.scopeLevel,
        scope: deleted.scope,
        resourceType: deleted.resourceType,
        resource: deleted.resource,
      });
      await this.setAccessPolicyCache(dummyAccessPolicy);
    }
    return deleted;
  }

  /**
   * 根据 scope 和 resource 删除访问策略
   * @param scopeLevel 范围层级
   * @param scope 范围
   * @param resourceType 资源类型
   * @param resource 资源ID
   */
  async deleteByScopeAndResource(
    scopeLevel: ScopeLevel,
    scope: string,
    resourceType: ResourceType,
    resource: string,
  ): Promise<void> {
    const deleted = await this.accessPolicyModel
      .deleteOne({
        scopeLevel,
        scope,
        resourceType,
        resource,
      })
      .exec();
    if (deleted.deletedCount > 0) {
      const dummyAccessPolicy = new this.accessPolicyModel({
        scopeLevel,
        scope,
        resourceType,
        resource,
      });
      await this.setAccessPolicyCache(dummyAccessPolicy);
    }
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
      await this.delete(id);
      return null;
    }

    // 如果资源存在，更新访问策略
    const { resourceName, filters } = resourceInfo;
    const updatedAccessPolicy = await this.accessPolicyModel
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
    await this.setAccessPolicyCache(updatedAccessPolicy);
    return updatedAccessPolicy;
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
