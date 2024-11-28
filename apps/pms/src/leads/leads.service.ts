import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateLeadsDto } from './dto/create-leads.dto';
import { ListLeadsQuery } from './dto/list-leads.dto';
import { UpdateLeadsDto } from './dto/update-leads.dto';
import { Leads, LeadsDocument } from './entities/leads.entity';

@Injectable()
export class LeadsService {
  constructor(
    @InjectModel(Leads.name) private readonly LeadsModel: Model<LeadsDocument>,
  ) {}

  create(createDto: CreateLeadsDto) {
    const createdLeads = new this.LeadsModel(createDto);
    return createdLeads.save();
  }

  count(query: ListLeadsQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.LeadsModel.countDocuments(filter).exec();
  }

  list(query: ListLeadsQuery): Promise<LeadsDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.LeadsModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<LeadsDocument> {
    return this.LeadsModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdateLeadsDto): Promise<LeadsDocument> {
    return this.LeadsModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
  }

  delete(id: string) {
    return this.LeadsModel.findByIdAndDelete(id).exec();
  }
}
