import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { settings } from "src/config/settings";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { MembershipService } from "src/membership";
import { UserService } from "src/user";
import { PalUser } from "src/user/entities/user.entity";

import { CreateUserCheckInRecordDto } from "./dto/create-user-check-in-record.dto";
import { ListUserCheckInRecordQuery } from "./dto/list-user-check-in-record.dto";
import {
  UserCheckInRecord,
  UserCheckInRecordDocument,
} from "./entities/user-check-in-record.entity";

@Injectable()
export class UserCheckInRecordService {
  constructor(
    @InjectModel(UserCheckInRecord.name)
    private readonly userCheckInRecordModel: Model<UserCheckInRecordDocument>,
    private readonly userService: UserService,
    @Inject(forwardRef(() => MembershipService))
    private readonly membershipService: MembershipService,
  ) {}

  async create(createDto: CreateUserCheckInRecordDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during userCheckInRecord creation:",
        error,
      );
    }

    const createdUserCheckInRecord = new this.userCheckInRecordModel({
      ...createDto,
      userScope: user?.scope,
    });

    const membership = await this.membershipService.getOrCreate(
      { uid: createDto.userId },
      { uid: createDto.userId },
    );
    const created = await createdUserCheckInRecord.save();
    await this.membershipService.addPoint(membership.id, {
      amount: settings.checkInPoint,
    });

    return created;
  }

  count(query: ListUserCheckInRecordQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.userCheckInRecordModel.countDocuments(filter).exec();
  }

  list(
    query: ListUserCheckInRecordQuery,
  ): Promise<UserCheckInRecordDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.userCheckInRecordModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<UserCheckInRecordDocument> {
    return this.userCheckInRecordModel.findById(id).exec();
  }

  async delete(userCheckInRecordId: string) {
    const userCheckInRecord = await this.get(userCheckInRecordId);
    if (!userCheckInRecord)
      throw new NotFoundException({
        code: errCodes.USER_CHECK_IN_RECORD_NOT_FOUND,
        message: `UserCheckInRecord ${userCheckInRecordId} not found.`,
        details: [
          {
            field: "userCheckInRecordId",
            message: `UserCheckInRecord ${userCheckInRecordId} not found.`,
          },
        ],
      });

    const membership = await this.membershipService.getOrCreate(
      { uid: userCheckInRecord.userId },
      { uid: userCheckInRecord.userId },
    );
    const res = await this.userCheckInRecordModel
      .findByIdAndDelete(userCheckInRecordId)
      .exec();
    await this.membershipService.subtractPoint(membership.id, {
      amount: settings.checkInPoint,
    });
    return res;
  }
}
