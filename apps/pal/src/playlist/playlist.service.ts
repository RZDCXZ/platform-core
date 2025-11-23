import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { UserService } from "src/user";

import { CreatePlaylistDto } from "./dto/create-playlist.dto";
import { ListPlaylistQuery } from "./dto/list-playlist.dto";
import { UpdatePlaylistDto } from "./dto/update-playlist.dto";
import { Playlist, PlaylistDocument } from "./entities/playlist.entity";

@Injectable()
export class PlaylistService {
  constructor(
    @InjectModel(Playlist.name)
    private readonly playlistModel: Model<PlaylistDocument>,
    private readonly userService: UserService,
  ) {}

  async create(createDto: CreatePlaylistDto) {
    try {
      await this.userService.get(createDto.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during invitation creation:",
        error,
      );
    }
    const created = new this.playlistModel(createDto);

    return created.save();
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
    return this.playlistModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.playlistModel.findByIdAndDelete(id).exec();
  }
}
