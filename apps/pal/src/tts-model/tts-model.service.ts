import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateTtsModelDto } from './dto/create-tts-model.dto';
import { ListTtsModelQuery } from './dto/list-tts-model.dto';
import { UpdateTtsModelDto } from './dto/update-tts-model.dto';
import { TtsModel, TtsModelDocument } from './entities/tts-model.entity';

@Injectable()
export class TtsModelService {
  constructor(
    @InjectModel(TtsModel.name)
    private readonly ttsModelModel: Model<TtsModelDocument>,
  ) {}

  create(createDto: CreateTtsModelDto) {
    const createdTtsModel = new this.ttsModelModel(createDto);
    return createdTtsModel.save();
  }

  count(query: ListTtsModelQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.ttsModelModel.countDocuments(filter).exec();
  }

  list(query: ListTtsModelQuery): Promise<TtsModelDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.ttsModelModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<TtsModelDocument> {
    return this.ttsModelModel.findById(id).exec();
  }

  getWithSecrets(id: string): Promise<TtsModelDocument> {
    return this.ttsModelModel.findById(id).select('+secrets').exec();
  }

  update(id: string, updateDto: UpdateTtsModelDto): Promise<TtsModelDocument> {
    return this.ttsModelModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  upsert(ttsModel: CreateTtsModelDto) {
    return this.ttsModelModel
      .findOneAndUpdate({ name: ttsModel.name }, ttsModel, { upsert: true })
      .exec();
  }

  delete(id: string) {
    return this.ttsModelModel.findByIdAndDelete(id).exec();
  }
}
