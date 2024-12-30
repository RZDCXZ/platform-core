import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CharacterService } from 'src/character';
import { errCodes } from 'src/common';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateTriggerDto } from './dto/create-trigger.dto';
import { ListTriggerQuery } from './dto/list-trigger.dto';
import { UpdateTriggerDto } from './dto/update-trigger.dto';
import { Trigger, TriggerDocument } from './entities/trigger.entity';

@Injectable()
export class TriggerService {
  constructor(
    @InjectModel(Trigger.name)
    private readonly triggerModel: Model<TriggerDocument>,
    private readonly characterService: CharacterService,
  ) {}

  async create(createDto: CreateTriggerDto) {
    const character = await this.characterService.get(createDto.target);
    if (!character)
      throw new NotFoundException({
        code: errCodes.CHARACTER_NOT_FOUND,
        message: `Character ${createDto.target} not found.`,
        details: [
          {
            field: 'target',
            message: `Character ${createDto.target} not found.`,
          },
        ],
      });
    const createdTrigger = new this.triggerModel(createDto);
    return await createdTrigger.save();
  }

  count(query: ListTriggerQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.triggerModel.countDocuments(filter).exec();
  }

  list(query: ListTriggerQuery): Promise<TriggerDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.triggerModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<TriggerDocument> {
    return this.triggerModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateTriggerDto,
  ): Promise<TriggerDocument> {
    const character = await this.characterService.get(updateDto.target);
    if (!character)
      throw new NotFoundException({
        code: errCodes.CHARACTER_NOT_FOUND,
        message: `Character ${updateDto.target} not found.`,
        details: [
          {
            field: 'target',
            message: `Character ${updateDto.target} not found.`,
          },
        ],
      });
    return this.triggerModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.triggerModel.findByIdAndDelete(id).exec();
  }
}
