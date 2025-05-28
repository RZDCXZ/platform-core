import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isMongoId } from "class-validator";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { FigurineService } from "src/figurine/figurine.service";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateFigurineCardDto } from "./dto/create-figurine-card.dto";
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

  count(query: ListFigurineCardQuery): Promise<number> {
    const { figurineId, ...restQuery } = query;
    const { filter } = buildMongooseQuery(restQuery);
    const finalFilter = {
      ...filter,
      ...(figurineId && { figurine: figurineId }),
    };
    return this.figurineCardModel.countDocuments(finalFilter).exec();
  }

  list(query: ListFigurineCardQuery): Promise<FigurineCardDocument[]> {
    const { figurineId, ...restQuery } = query;
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(restQuery);
    const finalFilter = {
      ...filter,
      ...(figurineId && { figurine: figurineId }),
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
