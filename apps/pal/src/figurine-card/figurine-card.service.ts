import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isMongoId } from "class-validator";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { Figurine, FigurineDocument, FigurineService } from "src/figurine";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateFigurineCardDto } from "./dto/create-figurine-card.dto";
import { GenFigurineCardDto } from "./dto/gen-figurine-card.dto";
import { ListFigurineCardQuery } from "./dto/list-figurine-card.dto";
import {
  FigurineCard,
  FigurineCardDocument,
} from "./entities/figurine-card.entity";

@Injectable()
export class FigurineCardService {
  constructor(
    @InjectModel(FigurineCard.name)
    private readonly figurineCardModel: Model<FigurineCardDocument>,
    @InjectModel(Figurine.name)
    private readonly figurineModel: Model<FigurineDocument>,
    private readonly figurineService: FigurineService,
  ) {}

  async create(uid: string, createDto: CreateFigurineCardDto) {
    if (!createDto.code.startsWith("FIG")) {
      throw new BadRequestException({
        code: errCodes.FIGURINE_CARD_CODE_INVALID,
        message: `Figurine card code ${createDto.code} is invalid.`,
        details: [
          {
            field: "code",
            message: `Figurine card code ${createDto.code} is invalid.`,
          },
        ],
      });
    }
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
    const createdFigurineCard = new this.figurineCardModel({
      ...createDto,
      figurine: figurine.id,
      createBy: uid,
    });
    return await createdFigurineCard.save();
  }

  async generate(uid: string, genDto: GenFigurineCardDto) {
    const createdFigurineCard = new this.figurineCardModel({
      ...genDto,
      createBy: uid,
    });
    return await createdFigurineCard.save();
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
  async count(query: ListFigurineCardQuery): Promise<number> {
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
    return this.figurineCardModel.countDocuments(finalFilter).exec();
  }

  async list(query: ListFigurineCardQuery): Promise<FigurineCardDocument[]> {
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
    return this.figurineCardModel
      .find(finalFilter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  getByIdOrCode(searchCriteria: string): Promise<FigurineCardDocument> {
    if (isMongoId(searchCriteria)) {
      return this.figurineCardModel.findById(searchCriteria).exec();
    }
    return this.figurineCardModel.findOne({ code: searchCriteria }).exec();
  }

  deleteByIdOrCode(searchCriteria: string) {
    if (isMongoId(searchCriteria)) {
      return this.figurineCardModel.findByIdAndDelete(searchCriteria).exec();
    }
    return this.figurineCardModel
      .findOneAndDelete({ code: searchCriteria })
      .exec();
  }
}
