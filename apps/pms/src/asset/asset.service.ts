import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateAssetDto } from './dto/create-asset.dto';
import { ListAssetQuery } from './dto/list-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { Asset, AssetDocument } from './entities/asset.entity';

const changeDto = (obj: CreateAssetDto | UpdateAssetDto) => {
  const { labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(labelIds && { labels: labelIds }),
  };
};

const changeQueryDto = (obj: ListAssetQuery) => {
  const { ...rest } = obj;
  return {
    ...changeDto(rest),
  };
};

@Injectable()
export class AssetService {
  constructor(
    @InjectModel(Asset.name) private readonly AssetModel: Model<AssetDocument>,
  ) {}

  create(createDto: CreateAssetDto) {
    const createdAsset = new this.AssetModel(changeDto(createDto));
    return createdAsset.save();
  }

  count(query: ListAssetQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeQueryDto(query));
    return this.AssetModel.countDocuments(filter).exec();
  }

  list(query: ListAssetQuery): Promise<AssetDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeQueryDto(query));
    return this.AssetModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<AssetDocument> {
    return this.AssetModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdateAssetDto): Promise<AssetDocument> {
    return this.AssetModel.findByIdAndUpdate(id, changeDto(updateDto), {
      new: true,
    }).exec();
  }

  delete(id: string) {
    return this.AssetModel.findByIdAndDelete(id).exec();
  }
}
