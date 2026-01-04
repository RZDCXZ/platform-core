import { Inject, Injectable, forwardRef } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import {
  AccessPolicyService,
  ResourceType,
  ScopeLevel,
} from "src/access-policy";
import { AudioTrack } from "src/audio-track";
import { dayjs } from "src/lib/dayjs";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { AddAlbumTrackDto } from "./dto/add-album-track.dto";
import { CreateAlbumDto } from "./dto/create-album.dto";
import { ListAlbumTrackQuery } from "./dto/list-album-track.dto";
import { ListAlbumQuery } from "./dto/list-album.dto";
import { UpdateAlbumDto } from "./dto/update-album.dto";
import { Album, AlbumDocument } from "./entities/album.entity";

const changeDto = (obj: CreateAlbumDto | UpdateAlbumDto | ListAlbumQuery) => {
  const { labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(labelIds && { labels: labelIds }),
  };
};

@Injectable()
export class AlbumService {
  constructor(
    @InjectModel(Album.name)
    private readonly AlbumModel: Model<AlbumDocument>,
    @Inject(forwardRef(() => AccessPolicyService))
    private readonly accessPolicyService: AccessPolicyService,
  ) {}

  async create(createDto: CreateAlbumDto) {
    const createdAlbum = new this.AlbumModel(changeDto(createDto));
    return await createdAlbum.save();
  }

  count(query: ListAlbumQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.AlbumModel.countDocuments(filter).exec();
  }

  list(query: ListAlbumQuery): Promise<AlbumDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));

    return this.AlbumModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<AlbumDocument> {
    return this.AlbumModel.findById(id).exec();
  }

  async update(id: string, updateDto: UpdateAlbumDto): Promise<AlbumDocument> {
    const updateQuery = { $set: changeDto(updateDto) };
    return await this.AlbumModel.findByIdAndUpdate(id, updateQuery, {
      new: true,
    }).exec();
  }

  async delete(id: string) {
    return await this.AlbumModel.findByIdAndDelete(id).exec();
  }

  private buildAlbumTrackScope(albumId: string) {
    return `${ScopeLevel.ALBUM}:${albumId}`;
  }

  async countTracks(
    albumId: string,
    query?: ListAlbumTrackQuery,
  ): Promise<number> {
    const count = await this.accessPolicyService.count({
      scopes: [this.buildAlbumTrackScope(albumId)],
      resourceType: ResourceType.AUDIO_TRACK,
      ...query,
    });
    return count;
  }

  async listTracks(
    albumId: string,
    query?: ListAlbumTrackQuery,
  ): Promise<AudioTrack[]> {
    const policies = await this.accessPolicyService.list({
      scopes: [this.buildAlbumTrackScope(albumId)],
      resourceType: ResourceType.AUDIO_TRACK,
      populate: true,
      ...query,
    });
    const list = policies
      .map((policy) => policy.audioTrack)
      .filter((audioTrack): audioTrack is AudioTrack => Boolean(audioTrack));
    return list;
  }

  async addTrack(
    albumId: string,
    addAlbumTrackDto: AddAlbumTrackDto,
  ): Promise<AudioTrack> {
    const result = await this.accessPolicyService.create({
      scopeLevel: ScopeLevel.ALBUM,
      scope: albumId,
      resourceType: ResourceType.AUDIO_TRACK,
      resource: addAlbumTrackDto.audioTrackId,
      displayOrder: dayjs().unix(),
    });
    // 维护 count 字段
    await this.AlbumModel.findByIdAndUpdate(
      albumId,
      { $inc: { count: 1 } },
      { new: true },
    ).exec();
    return result.audioTrack;
  }

  async removeTrack(albumId: string, audioTrackId: string): Promise<void> {
    await this.accessPolicyService.deleteByScopeAndResource(
      ScopeLevel.ALBUM,
      albumId,
      ResourceType.AUDIO_TRACK,
      audioTrackId,
    );
    // 维护 count 字段
    await this.AlbumModel.findByIdAndUpdate(
      albumId,
      { $inc: { count: -1 } },
      { new: true },
    ).exec();
  }
}
