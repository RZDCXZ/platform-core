import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateAlbumDto } from "./dto/create-album.dto";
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
}
