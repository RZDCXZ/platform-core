import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';

import { CreateDiscountOrderTicketDto } from './dto/create-discount-order-ticket.dto';
import { ListDiscountOrderTicketQuery } from './dto/list-discount-order-ticket.dto';
import { DOTOperationDto } from './dto/operate-discount-order-ticket.dto';
import { UpdateDiscountOrderTicketDto } from './dto/update-discount-order-ticket.dto';
import {
  DiscountOrderTicket,
  DiscountOrderTicketDocument,
  DOTOperationAction,
  DOTStatus,
} from './entities/discount-order-ticket.entity';

const changeDto = (
  obj:
    | CreateDiscountOrderTicketDto
    | UpdateDiscountOrderTicketDto
    | ListDiscountOrderTicketQuery,
) => {
  const { planId, ...rest } = obj;
  return {
    ...rest,
    ...(planId && { plan: planId }),
  };
};

@Injectable()
export class DiscountOrderTicketService {
  constructor(
    @InjectModel(DiscountOrderTicket.name)
    private readonly discountOrderTicketModel: Model<DiscountOrderTicketDocument>,
    private readonly userService: UserService,
  ) {}

  async create(createDto: CreateDiscountOrderTicketDto, creatorId: string) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.customerId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during discount order ticket creation:',
        error,
      );
    }
    const createdDiscountOrderTicket = new this.discountOrderTicketModel({
      ...changeDto(createDto),
      creatorId,
      operations: [
        {
          action: DOTOperationAction.SUBMIT,
          operatorId: creatorId,
        },
      ],
      customerScope: user?.scope,
    });

    return await createdDiscountOrderTicket.save();
  }

  count(query: ListDiscountOrderTicketQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.discountOrderTicketModel.countDocuments(filter).exec();
  }

  list(
    query: ListDiscountOrderTicketQuery,
  ): Promise<DiscountOrderTicketDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.discountOrderTicketModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<DiscountOrderTicketDocument> {
    return this.discountOrderTicketModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateDiscountOrderTicketDto,
  ): Promise<DiscountOrderTicketDocument> {
    return this.discountOrderTicketModel
      .findByIdAndUpdate(id, changeDto(updateDto), {
        new: true,
      })
      .exec();
  }

  delete(id: string) {
    return this.discountOrderTicketModel.findByIdAndDelete(id).exec();
  }

  approve(id: string, operatorId: string, dto: DOTOperationDto) {
    return this.discountOrderTicketModel
      .findByIdAndUpdate(
        id,
        {
          status: DOTStatus.APPROVED,
          $push: {
            operations: {
              action: DOTOperationAction.APPROVE,
              operatorId,
              ...dto,
            },
          },
        },
        { new: true },
      )
      .exec();
  }

  reject(id: string, operatorId: string, dto: DOTOperationDto) {
    return this.discountOrderTicketModel
      .findByIdAndUpdate(
        id,
        {
          status: DOTStatus.REJECTED,
          $push: {
            operations: {
              action: DOTOperationAction.REJECT,
              operatorId,
              ...dto,
            },
          },
        },
        { new: true },
      )
      .exec();
  }

  reopen(id: string, operatorId: string, dto: DOTOperationDto) {
    return this.discountOrderTicketModel
      .findByIdAndUpdate(
        id,
        {
          status: DOTStatus.PENDING,
          $push: {
            operations: {
              action: DOTOperationAction.REOPEN,
              operatorId,
              ...dto,
            },
          },
        },
        { new: true },
      )
      .exec();
  }
}
