import { InjectQueue } from "@nestjs/bull";
import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Queue } from "bull";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import {
  ACTION_FIGURINE_CARD_GEN_RECORD,
  JOB_FIGURINE_CARD_GEN_RECORD,
} from "src/config/constants";
import { Figurine, FigurineDocument } from "src/figurine";
import { FigurineService } from "src/figurine/figurine.service";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateFigurineCardGenRecordDto } from "./dto/create-figurine-card-gen-record.dto";
import { ListFigurineCardGenRecordQuery } from "./dto/list-figurine-card-gen-record.dto";
import {
  FigurineCardGenRecord,
  FigurineCardGenRecordDocument,
} from "./entities/figurine-card-gen-record.entity";

@Injectable()
export class FigurineCardGenRecordService {
  constructor(
    @InjectModel(FigurineCardGenRecord.name)
    private readonly FigurineCardGenRecordModel: Model<FigurineCardGenRecordDocument>,
    @InjectModel(Figurine.name)
    private readonly figurineModel: Model<FigurineDocument>,
    private readonly figurineService: FigurineService,
    @InjectQueue(JOB_FIGURINE_CARD_GEN_RECORD)
    private readonly figurineCardGenRecordQueue: Queue,
  ) {}

  async create(uid: string, createDto: CreateFigurineCardGenRecordDto) {
    const figurine = await this.figurineService.get(createDto.figurineId);
    if (!figurine)
      throw new NotFoundException({
        code: errCodes.FIGURINE_NOT_FOUND,
        message: `Figurine ${createDto.figurineId} not found.`,
        details: [
          {
            field: "figurineId",
            message: `Figurine ${createDto.figurineId} not found.`,
          },
        ],
      });
    const createdFigurineCardGenRecord = new this.FigurineCardGenRecordModel({
      ...createDto,
      figurine: figurine.id,
      createBy: uid,
    });
    const figurineCardGenRecord = await createdFigurineCardGenRecord.save();
    await this.figurineCardGenRecordQueue.add(
      ACTION_FIGURINE_CARD_GEN_RECORD,
      figurineCardGenRecord.id,
    );
    return figurineCardGenRecord;
  }
  async getFigurineIdsFromQuery(
    characterId?: string,
    figurineId?: string,
  ): Promise<string[]> {
    if (characterId && figurineId) {
      const match = await this.figurineModel.exists({
        _id: figurineId,
        character: characterId,
      });
      return match ? [figurineId] : [];
    }

    if (characterId) {
      const figurines = await this.figurineModel
        .find({ character: characterId }, { _id: 1 })
        .lean();
      return figurines.map((f) => f._id.toString());
    }

    if (figurineId) {
      return [figurineId];
    }

    return null;
  }
  async count(query: ListFigurineCardGenRecordQuery): Promise<number> {
    const { characterId, figurineId, ...restQuery } = query;
    // 查询符合 characterId 的 figurineIds
    const figurineIds = await this.getFigurineIdsFromQuery(
      characterId,
      figurineId,
    );
    const { filter } = buildMongooseQuery(restQuery);
    const finalFilter = {
      ...filter,
      ...(figurineIds && { figurine: { $in: figurineIds } }),
    };
    return this.FigurineCardGenRecordModel.countDocuments(finalFilter).exec();
  }

  async list(
    query: ListFigurineCardGenRecordQuery,
  ): Promise<FigurineCardGenRecordDocument[]> {
    const { characterId, figurineId, ...restQuery } = query;
    // 查询符合 characterId 的 figurineIds
    const figurineIds = await this.getFigurineIdsFromQuery(
      characterId,
      figurineId,
    );
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(restQuery);
    const finalFilter = {
      ...filter,
      ...(figurineIds && { figurine: { $in: figurineIds } }),
    };

    return this.FigurineCardGenRecordModel.find(finalFilter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }
  get(figurineCardGenRecordId: string): Promise<FigurineCardGenRecordDocument> {
    return this.FigurineCardGenRecordModel.findById(
      figurineCardGenRecordId,
    ).exec();
  }

  delete(figurineCardGenRecordId: string) {
    return this.FigurineCardGenRecordModel.findByIdAndDelete(
      figurineCardGenRecordId,
    ).exec();
  }
}
