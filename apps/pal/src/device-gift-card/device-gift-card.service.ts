import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { UserService } from 'src/user';

import {
  CreateDeviceGiftCardByGenDto,
  CreateDeviceGiftCardDto,
} from './dto/create-device-gift-card.dto';
import { ListDeviceGiftCardQuery } from './dto/list-device-gift-card.dto';
import { UpdateDeviceGiftCardDto } from './dto/update-device-gift-card.dto';
import { UpdateDgcByRedeemDto } from './dto/update-dgc-by-redeem.dto';
import {
  DeviceGiftCard,
  DeviceGiftCardDocument,
} from './entities/device-gift-card.entity';

const changeDto = (obj: CreateDeviceGiftCardDto | UpdateDeviceGiftCardDto) => {
  const { campaignId, ...rest } = obj;
  return {
    ...rest,
    ...(campaignId && { campaign: campaignId }),
  };
};

const changeListDto = (obj: ListDeviceGiftCardQuery) => {
  const { campaignId, virtualDeviceId, orderId, ...rest } = obj;
  return {
    ...rest,
    ...(campaignId && { campaign: campaignId }),
    ...(virtualDeviceId && { virtualDevice: virtualDeviceId }),
    ...(orderId && { orders: { $in: [orderId] } }),
  };
};

const changeUpdateDgcByRedeemDto = (obj: UpdateDgcByRedeemDto) => {
  const { virtualDeviceId, orderIds, subscriptionId, ...rest } = obj;
  return {
    ...rest,
    ...(virtualDeviceId && { virtualDevice: virtualDeviceId }),
    ...(orderIds && { orders: orderIds }),
    ...(subscriptionId && { subscription: subscriptionId }),
  };
};

@Injectable()
export class DeviceGiftCardService {
  constructor(
    @InjectModel(DeviceGiftCard.name)
    private readonly deviceGiftCardModel: Model<DeviceGiftCardDocument>,
    private readonly userService: UserService,
  ) {}

  create(createDto: CreateDeviceGiftCardDto, expireAt: Date) {
    const createdDeviceGiftCard = new this.deviceGiftCardModel({
      ...changeDto(createDto),
      expireAt,
    });
    return createdDeviceGiftCard.save();
  }

  createByGen(createDto: CreateDeviceGiftCardByGenDto) {
    const createdDeviceGiftCard = new this.deviceGiftCardModel(
      changeDto(createDto),
    );
    return createdDeviceGiftCard.save();
  }

  count(query: ListDeviceGiftCardQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeListDto(query));
    return this.deviceGiftCardModel.countDocuments(filter).exec();
  }

  list(query: ListDeviceGiftCardQuery): Promise<DeviceGiftCardDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeListDto(query));
    return this.deviceGiftCardModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<DeviceGiftCardDocument> {
    return this.deviceGiftCardModel.findById(id).exec();
  }

  getByCode(code: string): Promise<DeviceGiftCardDocument> {
    return this.deviceGiftCardModel.findOne({ code }).exec();
  }

  update(
    id: string,
    updateDto: UpdateDeviceGiftCardDto,
  ): Promise<DeviceGiftCardDocument> {
    return this.deviceGiftCardModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
  }

  async updateByRedeem(
    id: string,
    updateDgcByRedeem: UpdateDgcByRedeemDto,
  ): Promise<DeviceGiftCardDocument> {
    try {
      if (updateDgcByRedeem.uid) {
        const user = await this.userService.get(updateDgcByRedeem.uid);
        updateDgcByRedeem['userScope'] = user.scope;
      }
    } catch (error) {
      console.error(
        'Error retrieving user scope during device gift card update by redeem:',
        error,
      );
    }
    return this.deviceGiftCardModel
      .findByIdAndUpdate(id, changeUpdateDgcByRedeemDto(updateDgcByRedeem), {
        new: true,
      })
      .exec();
  }

  delete(id: string) {
    return this.deviceGiftCardModel.findByIdAndDelete(id).exec();
  }
}
