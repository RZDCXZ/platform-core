import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateLabelDto } from './dto/create-label.dto';
import { ListLabelQuery } from './dto/list-label.dto';
import { UpdateLabelDto } from './dto/update-label.dto';
import { Label, LabelDocument } from './entities/label.entity';

@Injectable()
export class LabelService {
  constructor(
    @InjectModel(Label.name) private readonly LabelModel: Model<LabelDocument>,
  ) {}

  create(createDto: CreateLabelDto) {
    const createdLabel = new this.LabelModel(createDto);
    return createdLabel.save();
  }

  count(query: ListLabelQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.LabelModel.countDocuments(filter).exec();
  }

  list(query: ListLabelQuery): Promise<LabelDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.LabelModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<LabelDocument> {
    return this.LabelModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdateLabelDto): Promise<LabelDocument> {
    return this.LabelModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
  }

  delete(id: string) {
    return this.LabelModel.findByIdAndDelete(id).exec();
  }
}
