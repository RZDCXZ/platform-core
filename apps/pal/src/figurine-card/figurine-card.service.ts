import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { BaseDeleteDto } from "@repo/shared-module/common/mongo/mongo.dto";
import { isMongoId } from "class-validator";
import { Model } from "mongoose";

import { AccessPolicyService } from "src/access-policy";
import { errCodes } from "src/common";
import { Figurine, FigurineDocument, FigurineService } from "src/figurine";
import { dayjs } from "src/lib/dayjs";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { MembershipService } from "src/membership";
import {
  UftState,
  UserFigurineToken,
  UserFigurineTokenDocument,
} from "src/user-figurine-token/entities/user-figurine-token.entity";

import { CreateFigurineCardDto } from "./dto/create-figurine-card.dto";
import { GenFigurineCardDto } from "./dto/gen-figurine-card.dto";
import { ListFigurineCardQuery } from "./dto/list-figurine-card.dto";
import { RedeemFigurineCardDto } from "./dto/redeem-figurine-card.dto";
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
    @InjectModel(UserFigurineToken.name)
    private readonly userFigurineTokenModel: Model<UserFigurineTokenDocument>,
    private readonly figurineService: FigurineService,
    private readonly membershipService: MembershipService,
    @Inject(forwardRef(() => AccessPolicyService))
    private readonly accessPolicyService: AccessPolicyService,
  ) {}

  async create(createDto: CreateFigurineCardDto) {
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
    if (query.useBy && String(query.useBy_exists) === "false") {
      return 0;
    }
    // 查询符合 characterId 的 figurineIds
    const figurineIds = await this.getFigurineIdsFromQuery(
      characterId,
      figurineId,
    );
    const { filter } = buildMongooseQuery(restQuery);
    const finalFilter = {
      ...filter,
      ...(figurineIds && { figurine: { $in: figurineIds } }),
      ...(query.useBy && { useBy: query.useBy }),
    };
    return this.figurineCardModel.countDocuments(finalFilter).exec();
  }

  async list(query: ListFigurineCardQuery): Promise<FigurineCardDocument[]> {
    const { characterId, figurineId, ...restQuery } = query;
    if (query.useBy && String(query.useBy_exists) === "false") {
      return [];
    }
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
      ...(query.useBy && { useBy: query.useBy }),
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
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.figurineCardModel.findOne(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  deleteByIdOrCode(searchCriteria: string, deleteDto: BaseDeleteDto) {
    // 检查是否是有效的 MongoDB ObjectId
    if (isMongoId(searchCriteria)) {
      return this.figurineCardModel
        .findByIdAndUpdate(searchCriteria, deleteDto)
        .exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.figurineCardModel.findOneAndUpdate(query, deleteDto).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  async restoreByIdOrCode(searchCriteria: string) {
    const figurineCard = await this.getByIdOrCode(searchCriteria);
    if (figurineCard && (!figurineCard.deleteBy || !figurineCard.deleteAt)) {
      throw new PreconditionFailedException({
        code: errCodes.FIGURINE_CARD_CANNOT_RESTORE,
        message: `FigurineCard ${searchCriteria} is not deleted and cannot be restored.`,
        details: [
          {
            field: "figurineCardId",
            message: `FigurineCard ${searchCriteria} is not in a deleted state.`,
          },
        ],
      });
    }
    const updateQuery = {
      $unset: {
        deleteBy: 1,
        deleteAt: 1,
      },
    };
    if (isMongoId(searchCriteria)) {
      return this.figurineCardModel
        .findByIdAndUpdate(searchCriteria, updateQuery, { new: true })
        .exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.figurineCardModel
          .findOneAndUpdate(query, updateQuery, { new: true })
          .exec();
      }
    }
    return Promise.resolve(null);
  }

  async redeemByIdOrCode(
    searchCriteria: string,
    uid: string,
    redeemFigurineCardDto: RedeemFigurineCardDto,
  ) {
    const figurineCard = await this.getByIdOrCode(searchCriteria);
    if (!figurineCard) {
      throw new NotFoundException({
        code: errCodes.FIGURINE_CARD_NOT_FOUND,
        message: `FigurineCard ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `FigurineCard ${searchCriteria} not found.`,
          },
        ],
      });
    }
    if (figurineCard.useBy) {
      throw new PreconditionFailedException({
        code: errCodes.FIGURINE_CARD_ALREADY_USED,
        message: `FigurineCard ${searchCriteria} already redeemed.`,
        details: [
          {
            field: "searchCriteria",
            message: `FigurineCard ${searchCriteria} already redeemed.`,
          },
        ],
      });
    }
    try {
      await getUser({ path: { userId: redeemFigurineCardDto.uId } });
    } catch (error) {
      throw new NotFoundException({
        code: errCodes.USER_NOT_FOUND,
        message: `User ${uid} not found.`,
        details: [
          {
            field: "uId",
            message: `User ${uid} not found.`,
          },
        ],
      });
    }
    //1.创建uft
    const userFigurineToken = new this.userFigurineTokenModel({
      figurine: figurineCard.figurine.id,
      figurineCard: figurineCard.id,
      transferUnlockAt: dayjs().add(30, "day").toDate(),
      owner: redeemFigurineCardDto.uId,
      createBy: uid,
      obtainAt: dayjs().toDate(),
      state: UftState.PENDING,
    });
    await userFigurineToken.save();

    // 更新 access policy
    await this.accessPolicyService.rebuildFromUFT(redeemFigurineCardDto.uId);

    //2.更新figurineCard
    figurineCard.useBy = redeemFigurineCardDto.uId;
    figurineCard.useAt = dayjs().toDate();
    figurineCard.uftId = userFigurineToken.id;
    await figurineCard.save();

    //3.获取memberShip中的palId
    const menberShip = await this.membershipService.getByUId(
      userFigurineToken.owner,
    );

    return {
      palId: menberShip?.palId || "",
      figurineCard,
    };
  }
}
