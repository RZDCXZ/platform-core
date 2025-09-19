import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { CreatePresetPromptDto } from "@repo/shared-module/preset-prompt/dto/create-preset-prompt.dto";
import { ListPresetPromptQuery } from "@repo/shared-module/preset-prompt/dto/list-preset-prompt.dto";
import { UpdatePresetPromptDto } from "@repo/shared-module/preset-prompt/dto/update-preset-prompt.dto";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import {
  PresetPrompt,
  PresetPromptDocument,
} from "./entities/preset-prompt.entity";

@Injectable()
export class PresetPromptService {
  constructor(
    @InjectModel(PresetPrompt.name)
    private presetPromptModel: Model<PresetPromptDocument>,
  ) {}

  async create(createDto: CreatePresetPromptDto) {
    const created = new this.presetPromptModel(createDto);
    return await created.save();
  }

  list(query: ListPresetPromptQuery) {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.presetPromptModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string) {
    return this.presetPromptModel.findById(id).exec();
  }

  update(id: string, updatePresetPromptDto: UpdatePresetPromptDto) {
    return this.presetPromptModel
      .findByIdAndUpdate(id, updatePresetPromptDto, {
        new: true,
      })
      .exec();
  }

  delete(id: string) {
    return this.presetPromptModel.findByIdAndDelete(id).exec();
  }

  count(query: ListPresetPromptQuery) {
    const { filter } = buildMongooseQuery(query);
    return this.presetPromptModel.countDocuments(filter).exec();
  }
}
