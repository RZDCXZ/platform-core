import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { MembershipService } from "src/membership";
import { UserService } from "src/user";
import { PalUser } from "src/user/entities/user.entity";
import { VirtualDeviceService } from "src/virtual-device";

import { CreateGearCheckInRecordDto } from "./dto/create-gear-check-in-record.dto";
import { ListGearCheckInRecordQuery } from "./dto/list-gear-check-in-record.dto";
import {
  GearCheckInRecord,
  GearCheckInRecordDocument,
} from "./entities/gear-check-in-record.entity";

@Injectable()
export class GearCheckInRecordService {
  constructor(
    @InjectModel(GearCheckInRecord.name)
    private readonly gearCheckInRecordModel: Model<GearCheckInRecordDocument>,
    private readonly userService: UserService,
    @Inject(forwardRef(() => MembershipService))
    private readonly membershipService: MembershipService,
    private readonly virtualDeviceService: VirtualDeviceService,
  ) {}

  async create(createDto: CreateGearCheckInRecordDto) {
    const gearResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: createDto.gearId,
      },
    });

    if (!gearResp.data) {
      throw new BadRequestException({
        code: errCodes.GEAR_NOT_FOUND,
        message: `Gear ${createDto.gearId} not found`,
        details: [
          {
            field: "gearId",
            message: `Gear ${createDto.gearId} not found`,
          },
        ],
      });
    }

    const virtualDevice = await this.virtualDeviceService.getByGearId(
      createDto.gearId,
    );
    if (!virtualDevice) {
      throw new BadRequestException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device retrieved by gear ${createDto.gearId} not found`,
        details: [
          {
            field: "gearId",
            message: `Virtual device retrieved by gear ${createDto.gearId} not found`,
          },
        ],
      });
    }

    const { bindTo } = gearResp.data;

    let user: PalUser;
    try {
      user = await this.userService.get(bindTo);
    } catch (error) {
      console.error(
        "Error retrieving user scope during gearCheckInRecord creation",
        error,
      );
    }

    const createdGearCheckInRecord = new this.gearCheckInRecordModel({
      ...createDto,
      userId: user?.id,
      userScope: user?.scope,
      virtualDeviceId: virtualDevice.id,
    });

    const membership = await this.membershipService.getOrCreate(
      { uid: user.id },
      { uid: user.id },
    );

    const created = await createdGearCheckInRecord.save();
    await this.membershipService.addPoint(membership.id, {
      amount: settings.checkInPoint,
    });
    return {
      virtualDevice,
      created,
    };
  }

  count(query: ListGearCheckInRecordQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.gearCheckInRecordModel.countDocuments(filter).exec();
  }

  list(
    query: ListGearCheckInRecordQuery,
  ): Promise<GearCheckInRecordDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.gearCheckInRecordModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<GearCheckInRecordDocument> {
    return this.gearCheckInRecordModel.findById(id).exec();
  }

  async delete(gearCheckInRecordId: string) {
    const gearCheckInRecord = await this.get(gearCheckInRecordId);
    if (!gearCheckInRecord)
      throw new NotFoundException({
        code: errCodes.GEAR_CHECK_IN_RECORD_NOT_FOUND,
        message: `gearCheckInRecord ${gearCheckInRecordId} not found.`,
        details: [
          {
            message: `gearCheckInRecord ${gearCheckInRecordId} not found.`,
          },
        ],
      });

    const membership = await this.membershipService.getOrCreate(
      { uid: gearCheckInRecord.userId },
      { uid: gearCheckInRecord.userId },
    );
    const res = await this.gearCheckInRecordModel
      .findByIdAndDelete(gearCheckInRecordId)
      .exec();
    await this.membershipService.subtractPoint(membership.id, {
      amount: settings.checkInPoint,
    });

    const virtualDevice = await this.virtualDeviceService.get(
      gearCheckInRecord.virtualDeviceId,
    );
    return {
      gearCheckInRecord: res,
      virtualDevice,
    };
  }
}
