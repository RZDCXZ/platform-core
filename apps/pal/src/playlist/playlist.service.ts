import { Inject, Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { RedisClientType } from "redis";

import { settings } from "src/config";
import {
  EVENT_PLAYLIST_CREATED,
  EVENT_PLAYLIST_DELETED,
  EVENT_PLAYLIST_UPDATED,
} from "src/config/constants";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { UserService } from "src/user";

import { CreatePlaylistDto } from "./dto/create-playlist.dto";
import { ListPlaylistQuery } from "./dto/list-playlist.dto";
import { UpdatePlaylistDto } from "./dto/update-playlist.dto";
import { Playlist, PlaylistDocument } from "./entities/playlist.entity";
import {
  PlaylistCreatedEvent,
  PlaylistDeletedEvent,
  PlaylistUpdatedEvent,
} from "./playlist.events";

@Injectable()
export class PlaylistService {
  constructor(
    @InjectModel(Playlist.name)
    private readonly playlistModel: Model<PlaylistDocument>,
    private readonly userService: UserService,
    @Inject("REDIS_CLIENT") private readonly redisClient: RedisClientType,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private async setAccessPolicyCache(playlist: PlaylistDocument) {
    if (settings.accessPolicyCache.enabled) {
      const cacheKey = `${settings.accessPolicyCache.cacheKeys.playlistAlbum}${playlist.id}`;
      await this.redisClient.set(cacheKey, playlist.album.id);
    }
  }

  async create(createDto: CreatePlaylistDto) {
    try {
      await this.userService.get(createDto.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during invitation creation:",
        error,
      );
    }
    const toBeCreated = new this.playlistModel(createDto);
    const created = await toBeCreated.save();
    await this.setAccessPolicyCache(created);

    this.eventEmitter.emit(
      EVENT_PLAYLIST_CREATED,
      new PlaylistCreatedEvent(created),
    );
    return created;
  }

  count(query: ListPlaylistQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.playlistModel.countDocuments(filter).exec();
  }

  list(query: ListPlaylistQuery): Promise<PlaylistDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.playlistModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<PlaylistDocument> {
    return this.playlistModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdatePlaylistDto,
  ): Promise<PlaylistDocument> {
    try {
      await this.userService.get(updateDto.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during invitation update:",
        error,
      );
    }
    const updated = await this.playlistModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
    if (updated) {
      await this.setAccessPolicyCache(updated);
    }

    this.eventEmitter.emit(
      EVENT_PLAYLIST_UPDATED,
      new PlaylistUpdatedEvent(updated),
    );
    return updated;
  }

  async delete(id: string) {
    const deleted = await this.playlistModel.findByIdAndDelete(id).exec();
    if (deleted) {
      await this.setAccessPolicyCache(deleted);
    }

    this.eventEmitter.emit(
      EVENT_PLAYLIST_DELETED,
      new PlaylistDeletedEvent(id),
    );
    return deleted;
  }
}
