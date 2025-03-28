import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { errCodes } from 'src/common';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';
import { VirtualDeviceService } from 'src/virtual-device';

import { CreateReportDto } from './dto/create-report.dto';
import { ListReportQuery } from './dto/list-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { Report, ReportDocument, ReportStatus } from './entities/report.entity';

const changeDto = (obj: CreateReportDto | ListReportQuery) => {
  const { virtualDeviceId, ...rest } = obj;
  return {
    ...rest,
    ...(virtualDeviceId && { virtualDevice: virtualDeviceId }),
  };
};

@Injectable()
export class ReportService {
  constructor(
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    private readonly userService: UserService,
    private readonly virtualDeviceService: VirtualDeviceService,
  ) {}

  async create(createDto: CreateReportDto) {
    const virtualDevice = await this.virtualDeviceService.get(
      createDto.virtualDeviceId,
    );
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${createDto.virtualDeviceId} not found`,
        details: [
          {
            field: 'virtualDeviceId',
            message: `Virtual device ${createDto.virtualDeviceId} not found`,
          },
        ],
      });
    }
    let user: PalUser;
    try {
      user = await this.userService.get(virtualDevice.uid);
    } catch (error) {
      console.error(
        'Error retrieving user scope during report creation:',
        error,
      );
    }
    const createdReport = new this.reportModel({
      ...changeDto(createDto),
      uid: user?.id,
      userScope: user?.scope,
    });

    return await createdReport.save();
  }

  count(query: ListReportQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.reportModel.countDocuments(filter).exec();
  }

  list(query: ListReportQuery): Promise<ReportDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.reportModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<ReportDocument> {
    return this.reportModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateReportDto,
  ): Promise<ReportDocument> {
    return this.reportModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  async release(id: string) {
    const updated = await this.reportModel
      .findOneAndUpdate(
        {
          _id: id,
          status: { $ne: ReportStatus.RELEASED }, // Ensure it is not already released
        },
        {
          status: ReportStatus.RELEASED,
        },
        {
          new: true,
        },
      )
      .exec();
    if (!updated) {
      throw new PreconditionFailedException({
        code: errCodes.REPORT_CANNOT_RELEASE,
        message: `Report ${id} not found or not in created status`,
        details: [
          {
            field: 'reportId',
            message: `Report ${id} not found or not in created status`,
          },
        ],
      });
    }
    return updated; // Return the updated report document
  }

  delete(id: string) {
    return this.reportModel.findByIdAndDelete(id).exec();
  }

  getMany(ids: string[]): Promise<ReportDocument[]> {
    return this.reportModel.find({ _id: { $in: ids } }).exec();
  }
}
