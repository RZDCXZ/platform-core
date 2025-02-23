import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import dayjs from '@repo/ts-utils/dayjs';
import { Model } from 'mongoose';
import { nanoid } from 'nanoid';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';

import { CreateInvitationDto } from './dto/create-invitation.dto';
import { ListInvitationQuery } from './dto/list-invitation.dto';
import { UpdateInvitationDto } from './dto/update-invitation.dto';
import {
  Invitation,
  InvitationDocument,
  InvitationStatus,
} from './entities/invitation.entity';

@Injectable()
export class InvitationService {
  constructor(
    @InjectModel(Invitation.name)
    private readonly invitationModel: Model<InvitationDocument>,
    private readonly userService: UserService,
  ) {}

  async create(createDto: CreateInvitationDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.createBy);
    } catch (error) {
      console.error(
        'Error retrieving user scope during invitation creation:',
        error,
      );
    }
    const createdInvitation = new this.invitationModel({
      ...createDto,
      code: nanoid(8),
      // 48 hours
      expireAt: dayjs().add(48, 'hour').toDate(),
      creatorScope: user?.scope,
    });

    return await createdInvitation.save();
  }

  count(query: ListInvitationQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.invitationModel.countDocuments(filter).exec();
  }

  list(query: ListInvitationQuery): Promise<InvitationDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.invitationModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<InvitationDocument> {
    return this.invitationModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateInvitationDto,
  ): Promise<InvitationDocument> {
    try {
      if (updateDto.createBy) {
        const user = await this.userService.get(updateDto.createBy);
        updateDto['creatorScope'] = user.scope;
      }
    } catch (error) {
      console.error(
        'Error retrieving user scope during invitation update:',
        error,
      );
    }
    return this.invitationModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.invitationModel.findByIdAndDelete(id).exec();
  }

  accept(id: string) {
    return this.invitationModel
      .findByIdAndUpdate(
        id,
        {
          status: InvitationStatus.ACCEPTED,
        },
        { new: true },
      )
      .exec();
  }

  reject(id: string) {
    return this.invitationModel
      .findByIdAndUpdate(
        id,
        {
          status: InvitationStatus.REJECTED,
        },
        { new: true },
      )
      .exec();
  }
}
