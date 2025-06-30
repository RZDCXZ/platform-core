import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import dayjs from "@repo/ts-utils/dayjs";
import { Model } from "mongoose";

import { AccessPolicyService } from "src/access-policy";
import { errCodes } from "src/common";
import { Figurine, FigurineDocument, FigurineService } from "src/figurine";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { MembershipService } from "src/membership";

import { CreateUserFigurineTokenDto } from "./dto/create-user-figurine-token.dto";
import { ListUserFigurineTokenQuery } from "./dto/list-user-figurine-token.dto";
import { TransferUserFigurineTokenDto } from "./dto/transfer-user-figurine-token.dto";
import { UpdateUserFigurineTokenDto } from "./dto/update-user-figurine-token.dto";
import {
  UftState,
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
    private readonly membershipService: MembershipService,
    @Inject(forwardRef(() => AccessPolicyService))
    private readonly accessPolicyService: AccessPolicyService,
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

    try {
      await getUser({ path: { userId: dto.owner } });
    } catch (error) {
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
    const createdUserFigurineToken = new this.userFigurineTokenModel({
      ...changeDto(createDto),
      obtainAt: dayjs().toDate(),
      transferUnlockAt: dayjs().add(30, "day").toDate(),
      state: UftState.PENDING,
    });
    const created = await createdUserFigurineToken.save();
    // 更新 access policy
    await this.accessPolicyService.rebuildFromUFT(createDto.owner);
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
    if (
      query.transferringTo &&
      String(query.transferringTo_exists) === "false"
    ) {
      return 0;
    }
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
        ...(query.transferringTo && { transferringTo: query.transferringTo }),
      })
      .exec();
  }

  async list(
    query: ListUserFigurineTokenQuery,
  ): Promise<UserFigurineTokenDocument[]> {
    const { relatedTo, figurineId, characterId, ...rest } = query;
    if (
      query.transferringTo &&
      String(query.transferringTo_exists) === "false"
    ) {
      return [];
    }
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
        ...(query.transferringTo && { transferringTo: query.transferringTo }),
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
    const deleted = await this.userFigurineTokenModel
      .findByIdAndDelete(userFigurineTokenId)
      .exec();
    // 更新 access policy
    await this.accessPolicyService.rebuildFromUFT(deleted.owner);
    return deleted;
  }

  async open(id: string): Promise<UserFigurineTokenDocument> {
    return this.userFigurineTokenModel
      .findByIdAndUpdate(
        id,
        {
          state: UftState.IDLE,
        },
        {
          new: true,
        },
      )
      .exec();
  }

  async transfer(
    userFigurineTokenId: string,
    dto: TransferUserFigurineTokenDto,
  ): Promise<UserFigurineTokenDocument> {
    const userFigurineToken = await this.userFigurineTokenModel
      .findById(userFigurineTokenId)
      .exec();
    if (!userFigurineToken) {
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_FOUND,
        message: `User figurine token ${userFigurineTokenId} not found.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} not found.`,
          },
        ],
      });
    }
    if (dayjs(userFigurineToken.transferUnlockAt).isSameOrAfter(dayjs())) {
      throw new PreconditionFailedException({
        code: errCodes.USER_FIGURINE_TOKEN_LOCKED,
        message: `User figurine token ${userFigurineTokenId} is locked and cannot be transferred.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} is locked and cannot be transferred.`,
          },
        ],
      });
    }
    if (userFigurineToken.transferringTo) {
      throw new PreconditionFailedException({
        code: errCodes.USER_FIGURINE_TOKEN_TRANSFERRING,
        message: `User figurine token ${userFigurineTokenId} is already transferring.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} is already transferring.`,
          },
        ],
      });
    }

    const membership = await this.membershipService.getByPalId(dto.palId);
    if (!membership) {
      throw new NotFoundException({
        code: errCodes.USER_NOT_FOUND,
        message: `User for ${dto.palId} not found.`,
        details: [
          {
            field: "palId",
            message: `User for ${dto.palId} not found.`,
          },
        ],
      });
    }

    if (userFigurineToken.owner === membership.uid) {
      throw new PreconditionFailedException({
        code: errCodes.USER_FIGURINE_TOKEN_TRANSFER_FORBIDDEN,
        message: `User figurine token ${userFigurineTokenId} cannot be transferred to the same user.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} cannot be transferred to the same user.`,
          },
        ],
      });
    }
    userFigurineToken.transferringTo = membership.uid;
    userFigurineToken.startTransferAt = dayjs().toDate();
    userFigurineToken.withdrawableAfter = dayjs().add(24, "hours").toDate();
    userFigurineToken.state = UftState.TRANSFERRING;
    return userFigurineToken.save();
  }

  async withdraw(userFigurineTokenId: string): Promise<{
    transferringTo: string;
    updatedUserFigurineToken: UserFigurineTokenDocument;
  }> {
    const userFigurineToken = await this.userFigurineTokenModel
      .findById(userFigurineTokenId)
      .exec();
    if (!userFigurineToken) {
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_FOUND,
        message: `User figurine token ${userFigurineTokenId} not found.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} not found.`,
          },
        ],
      });
    }

    if (
      !userFigurineToken.transferringTo ||
      dayjs(userFigurineToken.withdrawableAfter).isSameOrAfter(dayjs())
    ) {
      throw new PreconditionFailedException({
        code: errCodes.USER_FIGURINE_TOKEN_WITHDRAW_UNABLE,
        message: `User figurine token ${userFigurineTokenId} is not ready for withdrawal.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} is not ready for withdrawal.`,
          },
        ],
      });
    }
    const transferringTo = userFigurineToken.transferringTo;
    // 使用 unset 清除 withdrawableAfter 和 transferringTo 字段
    const updatedUserFigurineToken = await this.userFigurineTokenModel
      .findByIdAndUpdate(
        userFigurineTokenId,
        {
          $unset: {
            transferringTo: "",
            withdrawableAfter: "",
          },
          state: UftState.IDLE,
        },
        { new: true },
      )
      .exec();
    return {
      transferringTo,
      updatedUserFigurineToken,
    };
  }

  async accept(userFigurineTokenId: string): Promise<{
    originalOwner: string;
    updatedUserFigurineToken: UserFigurineTokenDocument;
  }> {
    const userFigurineToken = await this.userFigurineTokenModel
      .findById(userFigurineTokenId)
      .exec();
    if (!userFigurineToken) {
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_FOUND,
        message: `User figurine token ${userFigurineTokenId} not found.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} not found.`,
          },
        ],
      });
    }

    if (!userFigurineToken.transferringTo) {
      throw new PreconditionFailedException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_TRANSFERRING,
        message: `User figurine token ${userFigurineTokenId} is not transferring.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} is not transferring.`,
          },
        ],
      });
    }
    const originalOwner = userFigurineToken.owner;
    // 使用 unset 清除 withdrawableAfter 和 transferringTo 字段, 设置 obtainAt 和 owner 字段
    const updatedUserFigurineToken = await this.userFigurineTokenModel
      .findByIdAndUpdate(
        userFigurineTokenId,
        {
          $unset: {
            transferringTo: "",
            withdrawableAfter: "",
          },
          obtainAt: new Date(),
          owner: userFigurineToken.transferringTo,
          state: UftState.PENDING, // 重置状态为 PENDING
        },
        {
          new: true,
        },
      )
      .exec();
    // 更新 access policy
    await this.accessPolicyService.rebuildFromUFT(originalOwner);
    await this.accessPolicyService.rebuildFromUFT(
      updatedUserFigurineToken.owner,
    );
    return {
      originalOwner,
      updatedUserFigurineToken,
    };
  }

  async reject(userFigurineTokenId: string): Promise<{
    transferringTo: string;
    updatedUserFigurineToken: UserFigurineTokenDocument;
  }> {
    const userFigurineToken = await this.userFigurineTokenModel
      .findById(userFigurineTokenId)
      .exec();
    if (!userFigurineToken) {
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_FOUND,
        message: `User figurine token ${userFigurineTokenId} not found.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} not found.`,
          },
        ],
      });
    }

    if (!userFigurineToken.transferringTo) {
      throw new PreconditionFailedException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_TRANSFERRING,
        message: `User figurine token ${userFigurineTokenId} is not transferring.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `User figurine token ${userFigurineTokenId} is not transferring.`,
          },
        ],
      });
    }
    const transferringTo = userFigurineToken.transferringTo;
    // 使用 unset 清除 withdrawableAfter 和 transferringTo 字段
    const updatedUserFigurineToken = await this.userFigurineTokenModel
      .findByIdAndUpdate(
        userFigurineTokenId,
        {
          $unset: {
            transferringTo: "",
            withdrawableAfter: "",
          },
          state: UftState.IDLE, // 重置状态为 IDLE
        },
        { new: true },
      )
      .exec();
    return {
      transferringTo,
      updatedUserFigurineToken,
    };
  }
}
