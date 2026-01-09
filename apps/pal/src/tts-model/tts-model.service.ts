import { ConflictException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { Voice, VoiceDocument } from "src/voice/entities/voice.entity";

import { CreateTtsModelDto } from "./dto/create-tts-model.dto";
import { ListTtsModelQuery } from "./dto/list-tts-model.dto";
import { UpdateTtsModelDto } from "./dto/update-tts-model.dto";
import { TtsModel, TtsModelDocument } from "./entities/tts-model.entity";

@Injectable()
export class TtsModelService {
  constructor(
    @InjectModel(TtsModel.name)
    private readonly ttsModelModel: Model<TtsModelDocument>,
    @InjectModel(Voice.name)
    private readonly voiceModel: Model<VoiceDocument>,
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
    return this.ttsModelModel.findById(id).select("+secrets").exec();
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

  async safeDelete(id: string) {
    const voice = await this.voiceModel
      .findOne({
        $or: [{ ttsModel: id }, { ttsModelBackup: id }],
      })
      .exec();

    if (voice) {
      throw new ConflictException({
        code: errCodes.TTS_MODEL_IN_USE,
        message: "Cannot delete: TtsModel is in use by voices.",
      });
    }

    return this.delete(id);
  }
}
