import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { Figurine, FigurineDocument, FigurineService } from "src/figurine";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { UserService } from "src/user";

import { CreateUserFigurineTokenDto } from "./dto/create-user-figurine-token.dto";
import { ListUserFigurineTokenQuery } from "./dto/list-user-figurine-token.dto";
import { UpdateUserFigurineTokenDto } from "./dto/update-user-figurine-token.dto";
import {
  UserFigurineToken,
  UserFigurineTokenDocument,
} from "./entities/user-figurine-token.entity";

const changeDto = (
  dto: CreateUserFigurineTokenDto | ListUserFigurineTokenQuery,
) => {
  const { figurineId, ...rest } = dto;
  return {
    ...rest,
    ...(figurineId && { figurine: figurineId }),
  };
};

@Injectable()
export class UserFigurineTokenService {
  constructor(
    @InjectModel(UserFigurineToken.name)
    private readonly userFigurineTokenModel: Model<UserFigurineTokenDocument>,
    @InjectModel(Figurine.name)
    private readonly figurineModel: Model<FigurineDocument>,
    private readonly figurineService: FigurineService,
    private readonly userService: UserService,
  ) {}

  async checkParams(dto: CreateUserFigurineTokenDto) {
    const figurine = await this.figurineService.get(dto.figurineId);
    if (!figurine) {
      throw new NotFoundException({
        code: errCodes.FIGURINE_NOT_FOUND,
        message: `Figurine ${dto.figurineId} not found.`,
        details: [
          {
            field: "figurineId",
            message: `Figurine ${dto.figurineId} not found.`,
          },
        ],
      });
    }
    const user = await this.userService.get(dto.owner);
    if (!user) {
      throw new NotFoundException({
        code: errCodes.USER_NOT_FOUND,
        message: `User ${dto.owner} not found.`,
        details: [
          {
            field: "owner",
            message: `User ${dto.owner} not found.`,
          },
        ],
      });
    }
  }

  async create(createDto: CreateUserFigurineTokenDto) {
    await this.checkParams(createDto);
    const createdUserFigurineToken = new this.userFigurineTokenModel(
      changeDto(createDto),
    );
    const created = await createdUserFigurineToken.save();
    return created;
  }

  async getFigurineFilter(figurineId?: string, characterId?: string) {
    let figurineIds: string[] | null = null;
    if (characterId) {
      const figurines = await this.figurineModel
        .find({ character: characterId })
        .exec();
      figurineIds = figurines.map((v) => v.id as string);
    }
    if (figurineId && !characterId) {
      return { figurine: figurineId };
    } else if (!figurineId && characterId) {
      return { figurine: { $in: figurineIds } };
    } else if (figurineId && characterId) {
      return {
        $and: [{ figurine: figurineId }, { figurine: { $in: figurineIds } }],
      };
    }
    return {};
  }

  async count(query: ListUserFigurineTokenQuery): Promise<number> {
    const { relatedTo, figurineId, characterId, ...rest } = query;
    const { filter } = buildMongooseQuery(rest);
    const relatedToFilter = {
      ...(relatedTo && {
        $or: [{ owner: relatedTo }, { transferringTo: relatedTo }],
      }),
    };
    const figurineFilter = await this.getFigurineFilter(
      figurineId,
      characterId,
    );
    return this.userFigurineTokenModel
      .countDocuments({
        ...filter,
        ...relatedToFilter,
        ...figurineFilter,
      })
      .exec();
  }

  async list(
    query: ListUserFigurineTokenQuery,
  ): Promise<UserFigurineTokenDocument[]> {
    const { relatedTo, figurineId, characterId, ...rest } = query;
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(rest);
    const relatedToFilter = {
      ...(relatedTo && {
        $or: [{ owner: relatedTo }, { transferringTo: relatedTo }],
      }),
    };
    const figurineFilter = await this.getFigurineFilter(
      figurineId,
      characterId,
    );
    return this.userFigurineTokenModel
      .find({
        ...filter,
        ...relatedToFilter,
        ...figurineFilter,
      })
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<UserFigurineTokenDocument> {
    return this.userFigurineTokenModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateUserFigurineTokenDto,
  ): Promise<UserFigurineTokenDocument> {
    return this.userFigurineTokenModel
      .findByIdAndUpdate(id, updateDto, {
        new: true,
      })
      .exec();
  }

  async delete(userFigurineTokenId: string) {
    return this.userFigurineTokenModel
      .findByIdAndDelete(userFigurineTokenId)
      .exec();
  }
}
