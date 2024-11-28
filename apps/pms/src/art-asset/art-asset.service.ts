import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateArtAssetDto } from './dto/create-art-asset.dto';
import { ListArtAssetQuery } from './dto/list-art-asset.dto';
import { UpdateArtAssetDto } from './dto/update-art-asset.dto';
import { ArtAsset, ArtAssetDocument } from './entities/art-asset.entity';

const changeDto = (obj: CreateArtAssetDto | UpdateArtAssetDto) => {
  const { labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(labelIds && { labels: labelIds }),
  };
};

const changeQueryDto = (obj: ListArtAssetQuery) => {
  const { ...rest } = obj;
  return {
    ...changeDto(rest),
  };
};

@Injectable()
export class ArtAssetService {
  constructor(
    @InjectModel(ArtAsset.name)
    private readonly ArtAssetModel: Model<ArtAssetDocument>,
  ) {}

  create(createDto: CreateArtAssetDto) {
    const createdArtAsset = new this.ArtAssetModel(changeDto(createDto));
    return createdArtAsset.save();
  }

  count(query: ListArtAssetQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeQueryDto(query));
    return this.ArtAssetModel.countDocuments(filter).exec();
  }

  list(query: ListArtAssetQuery): Promise<ArtAssetDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeQueryDto(query));
    return this.ArtAssetModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<ArtAssetDocument> {
    return this.ArtAssetModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdateArtAssetDto): Promise<ArtAssetDocument> {
    return this.ArtAssetModel.findByIdAndUpdate(id, changeDto(updateDto), {
      new: true,
    }).exec();
  }

  delete(id: string) {
    return this.ArtAssetModel.findByIdAndDelete(id).exec();
  }
}
