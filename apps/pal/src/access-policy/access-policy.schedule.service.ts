import { forwardRef, Inject, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { RedisClientType } from "redis";

import { AlbumService } from "src/album";
import { AudioTrackService } from "src/audio-track";
import { CharacterService } from "src/character";
import { ChatTopicService } from "src/chat-topic";
import { settings } from "src/config";
import { PodcastService } from "src/podcast";
import { VoiceService } from "src/voice";

import {
  AccessPolicy,
  AccessPolicyDocument,
  ResourceType,
  ScopeLevel,
} from "./entities/access-policy.entity";

@Injectable()
export class AccessPolicyScheduleService {
  constructor(
    @InjectModel(AccessPolicy.name)
    private readonly accessPolicyModel: Model<AccessPolicyDocument>,
    private readonly characterService: CharacterService,
    private readonly voiceService: VoiceService,
    private readonly chatTopicService: ChatTopicService,
    private readonly podcastService: PodcastService,
    private readonly audioTrackService: AudioTrackService,
    @Inject(forwardRef(() => AlbumService))
    private readonly albumService: AlbumService,
    @Inject("REDIS_CLIENT") private readonly redisClient: RedisClientType,
  ) {}

  private async updateCacheForDeletedPolicies(
    deletedPolicies: Array<{
      scopeLevel: string;
      scope: string;
      resourceType: string;
    }>,
  ) {
    if (!settings.accessPolicyCache.enabled) return;

    const supportedResourceTypes = [
      ResourceType.ALBUM,
      ResourceType.CHAT_TOPIC,
      ResourceType.PODCAST,
      ResourceType.VOICE,
    ];

    // 筛选支持的资源类型
    const supportedPolicies = deletedPolicies.filter((policy) =>
      supportedResourceTypes.includes(policy.resourceType as ResourceType),
    );

    // 按 scopeLevel 和 scope 分组
    const scopeGroups = supportedPolicies.reduce(
      (acc, policy) => {
        const key = `${policy.scopeLevel}:${policy.scope}`;
        if (!acc[key]) {
          acc[key] = {
            scopeLevel: policy.scopeLevel,
            scope: policy.scope,
          };
        }
        return acc;
      },
      {} as Record<string, { scopeLevel: string; scope: string }>,
    );

    // 为每个 scopeLevel + scope 组合删除缓存
    for (const { scopeLevel, scope } of Object.values(scopeGroups)) {
      let cacheKeyPrefix: string | undefined;

      switch (scopeLevel) {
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
        const cacheKey = `${cacheKeyPrefix}${scope}`;
        await this.redisClient.del(cacheKey);
      }
    }
  }

  async syncAccessPolicyData() {
    // 同步CHARACTER和CHARACTER_FIGURINE类型的AccessPolicy
    await this.syncCharacterBasedAccessPolicies();

    // 同步VOICE类型的AccessPolicy
    await this.syncVoiceAccessPolicies();

    // 同步CHAT_TOPIC类型的AccessPolicy
    await this.syncChatTopicAccessPolicies();

    // 同步PODCAST类型的AccessPolicy
    await this.syncPodcastAccessPolicies();

    // 同步AUDIO_TRACK类型的AccessPolicy
    await this.syncAudioTrackAccessPolicies();

    // 同步ALBUM类型的AccessPolicy
    await this.syncAlbumAccessPolicies();
  }

  async syncVoiceAccessPolicies() {
    const batchSize = 1000;
    const cursor = this.accessPolicyModel
      .find({ resourceType: ResourceType.VOICE })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchUpdateVoiceFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdateVoiceFilterData(batch);
    }
  }

  async syncChatTopicAccessPolicies() {
    const batchSize = 1000;
    const cursor = this.accessPolicyModel
      .find({ resourceType: ResourceType.CHAT_TOPIC })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchUpdateChatTopicFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdateChatTopicFilterData(batch);
    }
  }

  async syncCharacterBasedAccessPolicies() {
    const resourceTypes = [
      ResourceType.CHARACTER,
      ResourceType.CHARACTER_FIGURINE,
    ];

    const batchSize = 1000;
    const cursor = this.accessPolicyModel
      .find({ resourceType: { $in: resourceTypes } })
      .cursor({ batchSize });

    let batch: Array<{ characterId: string; resourceType: ResourceType }> = [];
    for await (const { resource, resourceType } of cursor) {
      batch.push({
        characterId: resource,
        resourceType,
      });
      if (batch.length >= batchSize) {
        await this.batchUpdateCharacterBasedFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdateCharacterBasedFilterData(batch);
    }
  }

  async batchUpdateVoiceFilterData(voiceIds: string[]) {
    const voices = await this.voiceService.list({
      id: voiceIds,
      _limit: voiceIds.length,
    });
    const foundVoiceIds = voices.map((v) => v.id);
    const notFoundVoiceIds = voiceIds.filter(
      (id) => !foundVoiceIds.includes(id),
    );

    const ops: any[] = [];
    const deletedPolicies: Array<{
      scopeLevel: string;
      scope: string;
      resourceType: string;
    }> = [];

    // 收集要删除的策略信息以便更新缓存
    for (const voiceId of notFoundVoiceIds) {
      const policiesToDelete = await this.accessPolicyModel
        .find({
          resource: voiceId,
          resourceType: ResourceType.VOICE,
        })
        .select("scopeLevel scope resourceType")
        .exec();

      deletedPolicies.push(
        ...policiesToDelete.map((p) => ({
          scopeLevel: p.scopeLevel,
          scope: p.scope,
          resourceType: p.resourceType,
        })),
      );

      ops.push({
        deleteOne: {
          filter: {
            resource: voiceId,
            resourceType: ResourceType.VOICE,
          },
        },
      });
    }

    if (ops.length) {
      await this.accessPolicyModel.bulkWrite(ops);
      await this.updateCacheForDeletedPolicies(deletedPolicies);
    }
  }

  async batchUpdateChatTopicFilterData(chatTopicIds: string[]) {
    const chatTopics = await this.chatTopicService.list({
      id: chatTopicIds,
      _limit: chatTopicIds.length,
    });
    const foundChatTopicIds = chatTopics.map((ct) => ct.id);
    const notFoundChatTopicIds = chatTopicIds.filter(
      (id) => !foundChatTopicIds.includes(id),
    );

    const ops: any[] = [];
    const deletedPolicies: Array<{
      scopeLevel: string;
      scope: string;
      resourceType: string;
    }> = [];

    // 收集要删除的策略信息以便更新缓存
    for (const chatTopicId of notFoundChatTopicIds) {
      const policiesToDelete = await this.accessPolicyModel
        .find({
          resource: chatTopicId,
          resourceType: ResourceType.CHAT_TOPIC,
        })
        .select("scopeLevel scope resourceType")
        .exec();

      deletedPolicies.push(
        ...policiesToDelete.map((p) => ({
          scopeLevel: p.scopeLevel,
          scope: p.scope,
          resourceType: p.resourceType,
        })),
      );

      ops.push({
        deleteOne: {
          filter: {
            resource: chatTopicId,
            resourceType: ResourceType.CHAT_TOPIC,
          },
        },
      });
    }

    if (ops.length) {
      await this.accessPolicyModel.bulkWrite(ops);
      await this.updateCacheForDeletedPolicies(deletedPolicies);
    }
  }

  async batchUpdateCharacterBasedFilterData(
    batch: Array<{ characterId: string; resourceType: ResourceType }>,
  ) {
    const characterIds = batch.map((item) => item.characterId);
    const characters = await this.characterService.list({
      id: characterIds,
      _limit: characterIds.length,
    });
    const foundCharacterIds = characters.map((c) => c.id);

    const ops: any[] = [];

    // 更新找到的资源
    for (const character of characters) {
      const { type, tags, name } = character;
      const filters = [`type:${type}`].concat(tags.map((v) => `tagId:${v.id}`));

      // 为每个资源类型创建更新操作
      const characterBatchItems = batch.filter(
        (item) => item.characterId === character.id,
      );
      for (const item of characterBatchItems) {
        ops.push({
          updateOne: {
            filter: {
              resource: character.id,
              resourceType: item.resourceType,
            },
            update: {
              $set: {
                filters,
                title: name,
              },
            },
          },
        });
      }
    }

    // 删除找不到的资源策略
    const notFoundItems = batch.filter(
      (item) => !foundCharacterIds.includes(item.characterId),
    );
    const deletedPolicies: Array<{
      scopeLevel: string;
      scope: string;
      resourceType: string;
    }> = [];

    for (const item of notFoundItems) {
      const policiesToDelete = await this.accessPolicyModel
        .find({
          resource: item.characterId,
          resourceType: item.resourceType,
        })
        .select("scopeLevel scope resourceType")
        .exec();

      deletedPolicies.push(
        ...policiesToDelete.map((p) => ({
          scopeLevel: p.scopeLevel,
          scope: p.scope,
          resourceType: p.resourceType,
        })),
      );

      ops.push({
        deleteOne: {
          filter: {
            resource: item.characterId,
            resourceType: item.resourceType,
          },
        },
      });
    }

    if (ops.length) {
      await this.accessPolicyModel.bulkWrite(ops);
      await this.updateCacheForDeletedPolicies(deletedPolicies);
    }
  }

  async syncPodcastAccessPolicies() {
    const batchSize = 1000;
    const cursor = this.accessPolicyModel
      .find({ resourceType: ResourceType.PODCAST })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchUpdatePodcastFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdatePodcastFilterData(batch);
    }
  }

  async syncAudioTrackAccessPolicies() {
    const batchSize = 1000;
    const cursor = this.accessPolicyModel
      .find({ resourceType: ResourceType.AUDIO_TRACK })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchUpdateAudioTrackFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdateAudioTrackFilterData(batch);
    }
  }

  async syncAlbumAccessPolicies() {
    const batchSize = 1000;
    const cursor = this.accessPolicyModel
      .find({ resourceType: ResourceType.ALBUM })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchUpdateAlbumFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdateAlbumFilterData(batch);
    }
  }

  async batchUpdatePodcastFilterData(podcastIds: string[]) {
    const podcasts = await this.podcastService.list({
      id: podcastIds,
      _limit: podcastIds.length,
    });
    const foundPodcastIds = podcasts.map((p) => p.id);
    const notFoundPodcastIds = podcastIds.filter(
      (id) => !foundPodcastIds.includes(id),
    );

    const ops: any[] = [];
    const deletedPolicies: Array<{
      scopeLevel: string;
      scope: string;
      resourceType: string;
    }> = [];

    // 收集要删除的策略信息以便更新缓存
    for (const podcastId of notFoundPodcastIds) {
      const policiesToDelete = await this.accessPolicyModel
        .find({
          resource: podcastId,
          resourceType: ResourceType.PODCAST,
        })
        .select("scopeLevel scope resourceType")
        .exec();

      deletedPolicies.push(
        ...policiesToDelete.map((p) => ({
          scopeLevel: p.scopeLevel,
          scope: p.scope,
          resourceType: p.resourceType,
        })),
      );

      ops.push({
        deleteOne: {
          filter: {
            resource: podcastId,
            resourceType: ResourceType.PODCAST,
          },
        },
      });
    }

    if (ops.length) {
      await this.accessPolicyModel.bulkWrite(ops);
      await this.updateCacheForDeletedPolicies(deletedPolicies);
    }
  }

  async batchUpdateAudioTrackFilterData(audioTrackIds: string[]) {
    const audioTracks = await this.audioTrackService.list({
      id: audioTrackIds,
      _limit: audioTrackIds.length,
    });
    const foundAudioTrackIds = audioTracks.map((track) => track.id);
    const notFoundAudioTrackIds = audioTrackIds.filter(
      (id) => !foundAudioTrackIds.includes(id),
    );

    const ops: any[] = [];
    const deletedPolicies: Array<{
      scopeLevel: string;
      scope: string;
      resourceType: string;
    }> = [];

    for (const audioTrackId of notFoundAudioTrackIds) {
      const policiesToDelete = await this.accessPolicyModel
        .find({
          resource: audioTrackId,
          resourceType: ResourceType.AUDIO_TRACK,
        })
        .select("scopeLevel scope resourceType")
        .exec();

      deletedPolicies.push(
        ...policiesToDelete.map((p) => ({
          scopeLevel: p.scopeLevel,
          scope: p.scope,
          resourceType: p.resourceType,
        })),
      );

      ops.push({
        deleteOne: {
          filter: {
            resource: audioTrackId,
            resourceType: ResourceType.AUDIO_TRACK,
          },
        },
      });
    }

    if (ops.length) {
      await this.accessPolicyModel.bulkWrite(ops);
      await this.updateCacheForDeletedPolicies(deletedPolicies);
    }
  }

  async batchUpdateAlbumFilterData(albumIds: string[]) {
    const albums = await this.albumService.list({
      id: albumIds,
      _limit: albumIds.length,
    });
    const foundAlbumIds = albums.map((album) => album.id);
    const notFoundAlbumIds = albumIds.filter(
      (id) => !foundAlbumIds.includes(id),
    );

    const ops: any[] = [];
    const deletedPolicies: Array<{
      scopeLevel: string;
      scope: string;
      resourceType: string;
    }> = [];

    for (const albumId of notFoundAlbumIds) {
      const policiesToDelete = await this.accessPolicyModel
        .find({
          resource: albumId,
          resourceType: ResourceType.ALBUM,
        })
        .select("scopeLevel scope resourceType")
        .exec();

      deletedPolicies.push(
        ...policiesToDelete.map((p) => ({
          scopeLevel: p.scopeLevel,
          scope: p.scope,
          resourceType: p.resourceType,
        })),
      );

      ops.push({
        deleteOne: {
          filter: {
            resource: albumId,
            resourceType: ResourceType.ALBUM,
          },
        },
      });
    }

    if (ops.length) {
      await this.accessPolicyModel.bulkWrite(ops);
      await this.updateCacheForDeletedPolicies(deletedPolicies);
    }
  }
}
