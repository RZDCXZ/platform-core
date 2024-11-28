import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';

import { CreateReportDto } from './dto/create-report.dto';
import { ListReportQuery } from './dto/list-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { Report, ReportDocument } from './entities/report.entity';

const changeDto = (
  obj: CreateReportDto | UpdateReportDto | ListReportQuery,
) => {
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
  ) {}

  async create(createDto: CreateReportDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.uid);
    } catch (error) {
      console.error(
        'Error retrieving user scope during report creation:',
        error,
      );
    }
    const createdReport = new this.reportModel({
      ...changeDto(createDto),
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
    try {
      if (updateDto.uid) {
        const user = await this.userService.get(updateDto.uid);
        updateDto['userScope'] = user.scope;
      }
    } catch (error) {
      console.error('Error retrieving user scope during report update:', error);
    }
    return this.reportModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
  }

  delete(id: string) {
    return this.reportModel.findByIdAndDelete(id).exec();
  }

  getMany(ids: string[]): Promise<ReportDocument[]> {
    return this.reportModel.find({ _id: { $in: ids } }).exec();
  }
}
