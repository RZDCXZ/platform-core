import { CoreAPIClient as AiotCoreAPIClient } from '@haivivi/aiot-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { settings } from 'src/config';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { sortFilterByIndex } from 'src/lib/sort';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';

import { CreateDeviceLogAiotInputCommandDto } from './dto/create-device-aiot-input-command.dto';
import { CreateDeviceLogAiotInputMessageDto } from './dto/create-device-aiot-input-message.dto';
import { CreateDeviceLogAiotOutputCommandDto } from './dto/create-device-aiot-output-command.dto';
import { CreateDeviceLogAiotOutputMessageDto } from './dto/create-device-aiot-output-message.dto';
import { CreateDeviceLogVdAchievementUpdatedDto } from './dto/create-device-log-vd-achievement-updated.dto';
import { CreateDeviceLogVdBindingChangedDto } from './dto/create-device-log-vd-binding-changed.dto';
import { CreateDeviceLogVdCreatedDto } from './dto/create-device-log-vd-created.dto';
import { CreateDeviceLogVdDeletedDto } from './dto/create-device-log-vd-deleted.dto';
import { CreateDeviceLogVdUInvitationDto } from './dto/create-device-log-vd-invitation.dto';
import { CreateDeviceLogVdMitUpdatedDto } from './dto/create-device-log-vd-mit-updated.dto';
import { CreateDeviceLogVdReportCreatedDto } from './dto/create-device-log-vd-report-created.dto';
import { CreateDeviceLogVdUpdatedDto } from './dto/create-device-log-vd-updated.dto';
import { CreateDeviceLogDto } from './dto/create-device-log.dto';
import { ListDeviceLogQuery } from './dto/list-device-log.dto';
import { UpdateDeviceLogDto } from './dto/update-device-log.dto';
import { UpdateModerationDto } from './dto/update-moderation.dto';
import {
  DEVICE_LOG_INDEX,
  DeviceLog,
  DeviceLogDocument,
  DeviceLogType,
} from './entities/device-log.entity';
import { SerialNumber } from './utilities/sn';

@Injectable()
export class DeviceLogService {
  constructor(
    @InjectModel(DeviceLog.name)
    private readonly deviceLogModel: Model<DeviceLogDocument>,
    private readonly userService: UserService,
    @Inject('AIOT_CLIENT') private readonly aiotClient: AiotCoreAPIClient,
  ) {}

  async getSeriesNoOfGears(gearIds: string[]) {
    if (!gearIds || gearIds.length === 0) {
      return [];
    }
    let series: number[] = [];
    try {
      const gearsResp = await this.aiotClient.listProjectGears({
        projectKeyOrId: settings.aiot.project.key,
        id: gearIds,
      });
      const gears = gearsResp.data;
      series = gears.map((gear) => {
        return SerialNumber.decodeSn(gear.sn).model;
      });
      series = [...new Set(series)];
    } catch (e) {
      console.error('Failed to get gears series number:', e);
    }

    return series;
  }

  async create(createDto: CreateDeviceLogDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...createDto,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createAiotInputCommandLog(
    createDto: CreateDeviceLogAiotInputCommandDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.AITO_INPUT_COMMAND,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createAiotOutputCommandLog(
    createDto: CreateDeviceLogAiotOutputCommandDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.AITO_OUTPUT_COMMAND,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createAiotInputMessageLog(
    createDto: CreateDeviceLogAiotInputMessageDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.AIOT_INPUT_MESSAGE,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createAiotOutputMessageLog(
    createDto: CreateDeviceLogAiotOutputMessageDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.AITO_OUTPUT_MESSAGE,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdAchievementUpdatedLog(
    createDto: CreateDeviceLogVdAchievementUpdatedDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_ACHIEVEMENT_UPDATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdBindingChangedLog(
    createDto: CreateDeviceLogVdBindingChangedDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_BINDING_CHANGED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdCreatedLog(createDto: CreateDeviceLogVdCreatedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_CREATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdDeletedLog(createDto: CreateDeviceLogVdDeletedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_DELETED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdInvitationLog(createDto: CreateDeviceLogVdUInvitationDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_INVITATION,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdMitUpdatedLog(createDto: CreateDeviceLogVdMitUpdatedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_MIT_UPDATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdReportCreatedLog(createDto: CreateDeviceLogVdReportCreatedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_REPORT_CREATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdUpdatedLog(createDto: CreateDeviceLogVdUpdatedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        'Error retrieving user scope during device log creation:',
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_UPDATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async count(query: ListDeviceLogQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.deviceLogModel
      .countDocuments(sortFilterByIndex(filter, DEVICE_LOG_INDEX))
      .exec();
  }

  list(query: ListDeviceLogQuery): Promise<DeviceLogDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.deviceLogModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  listAll(query: ListDeviceLogQuery): Promise<DeviceLogDocument[]> {
    const { sort, filter } = buildMongooseQuery(query);
    return this.deviceLogModel.find(filter).sort(sort).exec();
  }

  get(id: string): Promise<DeviceLogDocument> {
    return this.deviceLogModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateDeviceLogDto,
  ): Promise<DeviceLogDocument> {
    return this.deviceLogModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.deviceLogModel.findByIdAndDelete(id).exec();
  }

  setModeration(id: string, updateDto: UpdateModerationDto) {
    const { moderation } = updateDto;
    if (!moderation) {
      return this.deviceLogModel
        .findByIdAndUpdate(
          id,
          {
            $unset: {
              moderation: '',
            },
          },
          { new: true },
        )
        .exec();
    }
    return this.deviceLogModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }
}
