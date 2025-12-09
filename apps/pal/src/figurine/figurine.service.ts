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

  async create(createDto: CreateFigurineDto) {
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
    });
    //创建小塑像
    const figurine = await createdFigurine.save();
    await this.characterService.updateFigurineCount(character.id);

    return figurine;
  }

  count(query: ListFigurineQuery): Promise<number> {
    const { characterId, ...restQuery } = query;
    const { filter } = buildMongooseQuery(restQuery);
    const finalFilter = {
      ...filter,
      ...(characterId && { character: characterId }),
    };
    return this.figurineModel.countDocuments(finalFilter).exec();
  }

  list(query: ListFigurineQuery): Promise<FigurineDocument[]> {
    const { characterId, ...restQuery } = query;
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(restQuery);
    const finalFilter = {
      ...filter,
      ...(characterId && { character: characterId }),
    };
    return this.figurineModel
      .find(finalFilter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<FigurineDocument> {
    return this.figurineModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateFigurineDto,
  ): Promise<FigurineDocument> {
    return this.figurineModel
      .findByIdAndUpdate(
        id,
        {
          ...updateDto,
        },
        {
          new: true,
        },
      )
      .exec();
  }

  /**
   * 删除小塑像
   * 删除小塑像时会更新角色的小塑像数量
   * @param id
   * @returns
   */
  async delete(id: string) {
    // 先获取完整的小塑像数据（确保 character 字段被自动填充）
    const figurine = await this.get(id);
    if (!figurine) {
      return null;
    }

    // 删除小塑像
    await this.figurineModel.deleteOne({ _id: id }).exec();

    // 保存角色 ID
    const characterId = figurine.character?.id;
    if (characterId) {
      // 更新角色的小塑像数量
      await this.characterService.updateFigurineCount(characterId);
    }

    return figurine;
  }
}
