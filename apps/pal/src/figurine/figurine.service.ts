import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { CharacterService } from "src/character";
import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateFigurineDto } from "./dto/create-figurine.dto";
import { ListFigurineQuery } from "./dto/list-figurine.dto";
import { UpdateFigurineDto } from "./dto/update-figurine.dto";
import { Figurine, FigurineDocument } from "./entities/figurine.entity";

@Injectable()
export class FigurineService {
  constructor(
    @InjectModel(Figurine.name)
    private readonly figurineModel: Model<FigurineDocument>,
    private readonly characterService: CharacterService,
  ) {}

  async create(uid: string, createDto: CreateFigurineDto) {
    const character = await this.characterService.get(createDto.characterId);
    if (!character)
      throw new NotFoundException({
        code: errCodes.CHARACTER_NOT_FOUND,
        message: `Character ${createDto.characterId} not found.`,
        details: [
          {
            field: "characterId",
            message: `Character ${createDto.characterId} not found.`,
          },
        ],
      });
    const createdFigurine = new this.figurineModel({
      ...createDto,
      character: character.id,
      createBy: uid,
    });
    return await createdFigurine.save();
  }

  count(query: ListFigurineQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.figurineModel.countDocuments(filter).exec();
  }

  list(query: ListFigurineQuery): Promise<FigurineDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.figurineModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<FigurineDocument> {
    return this.figurineModel.findById(id).exec();
  }

  async update(
    uid: string,
    id: string,
    updateDto: UpdateFigurineDto,
  ): Promise<FigurineDocument> {
    return this.figurineModel
      .findByIdAndUpdate(
        id,
        {
          ...updateDto,
          updateBy: uid,
        },
        {
          new: true,
        },
      )
      .exec();
  }

  delete(id: string) {
    return this.figurineModel.findByIdAndDelete(id).exec();
  }
}
