import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { ByWhoInterceptor } from "@repo/shared-module/auth/by-who.interceptor";
import { errCodes } from "src/common";
import { DeviceLogType } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { CreateDeviceLogUftChanedDto } from "src/device-log/dto/create-device-log-uft-chaned.dto";
import { UftOwnershipChangedType } from "src/device-log/entities/payload-uft-chaned.entity";
import { LogRecord, setDeviceLogContext } from "src/lib/log";
import { MembershipService } from "src/membership";

import { CreateUserFigurineTokenDto } from "./dto/create-user-figurine-token.dto";
import { ListUserFigurineTokenQuery } from "./dto/list-user-figurine-token.dto";
import { TransferUserFigurineTokenDto } from "./dto/transfer-user-figurine-token.dto";
import { UpdateUserFigurineTokenDto } from "./dto/update-user-figurine-token.dto";
import { UserFigurineToken } from "./entities/user-figurine-token.entity";
import { UserFigurineTokenService } from "./user-figurine-token.service";

@ApiTags("user-figurine-tokens")
@ApiBearerAuth()
@Controller("user-figurine-tokens")
@UseInterceptors(ByWhoInterceptor, DeviceLogInterceptor)
export class UserFigurineTokenController {
  constructor(
    private readonly userFigurineTokenService: UserFigurineTokenService,
    private readonly membershipService: MembershipService,
  ) {}

  /**
   * Create userFigurineToken
   */
  @ApiOperation({ operationId: "createUserFigurineToken" })
  @ApiCreatedResponse({
    description: "The userFigurineToken has been created successfully.",
    type: UserFigurineToken,
  })
  @LogRecord({
    type: DeviceLogType.UFT_OWNERSHIP_CHANED,
  })
  @Post()
  async create(
    @Body() createDto: CreateUserFigurineTokenDto,
    @Res() res: Response,
  ) {
    const uft = await this.userFigurineTokenService.create(createDto);
    const owner = await this.membershipService.getByUId(uft.owner);

    const deviceLogContext: Omit<
      CreateDeviceLogUftChanedDto,
      "userId" | "source"
    > = {
      userIds: [uft.owner],
      userFigurineTokenIds: [uft.id],
      characterIds: [uft.figurine?.character?.id],
      payload: {
        type: UftOwnershipChangedType.MINT,
        owner: uft.owner,
        ownerPalId: owner?.palId || "",
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(uft);

    return uft;
  }

  /**
   * List userFigurineTokens
   */
  @ApiOperation({ operationId: "listUserFigurineTokens" })
  @ApiOkResponse({
    description: "A paged array of userFigurineTokens.",
    type: [UserFigurineToken],
  })
  @Get()
  async list(@Query() query: ListUserFigurineTokenQuery, @Res() res: Response) {
    const data = await this.userFigurineTokenService.list(query);

    if (query._count) {
      const count = await this.userFigurineTokenService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find userFigurineToken by id
   */
  @ApiOperation({ operationId: "getUserFigurineToken" })
  @ApiOkResponse({
    description: "Get the userFigurineToken with expected id.",
    type: UserFigurineToken,
  })
  @Get(":userFigurineTokenId")
  async get(@Param("userFigurineTokenId") userFigurineTokenId: string) {
    const userFigurineToken =
      await this.userFigurineTokenService.get(userFigurineTokenId);
    if (!userFigurineToken)
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_FOUND,
        message: `UserFigurineToken ${userFigurineTokenId} not found.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `UserFigurineToken ${userFigurineTokenId} not found.`,
          },
        ],
      });
    return userFigurineToken;
  }

  /**
   * Update userFigurineToken
   */
  @ApiOperation({ operationId: "updateUserFigurineToken" })
  @ApiOkResponse({
    description: "The userFigurineToken updated.",
    type: UserFigurineToken,
  })
  @Patch(":userFigurineTokenId")
  async update(
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Body() updateDto: UpdateUserFigurineTokenDto,
  ) {
    const userFigurineToken = await this.userFigurineTokenService.update(
      userFigurineTokenId,
      updateDto,
    );
    if (!userFigurineToken)
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_FOUND,
        message: `UserFigurineToken ${userFigurineTokenId} not found.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `UserFigurineToken ${userFigurineTokenId} not found.`,
          },
        ],
      });
    return userFigurineToken;
  }

  /**
   * Delete userFigurineToken
   */
  @ApiOperation({ operationId: "deleteUserFigurineToken" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @LogRecord({
    type: DeviceLogType.UFT_OWNERSHIP_CHANED,
  })
  @Delete(":userFigurineTokenId")
  async delete(
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Res() res: Response,
  ) {
    const userFigurineToken =
      await this.userFigurineTokenService.get(userFigurineTokenId);
    if (!userFigurineToken)
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_FOUND,
        message: `UserFigurineToken ${userFigurineTokenId} not found.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `UserFigurineToken ${userFigurineTokenId} not found.`,
          },
        ],
      });
    await this.userFigurineTokenService.delete(userFigurineTokenId);
    const ownerMembership = await this.membershipService.getByUId(
      userFigurineToken.owner,
    );
    const recipientMembership = userFigurineToken.transferringTo
      ? await this.membershipService.getByUId(userFigurineToken.transferringTo)
      : null;

    const deviceLogContext: Omit<
      CreateDeviceLogUftChanedDto,
      "userId" | "source"
    > = {
      userIds: [
        userFigurineToken.transferringTo || "",
        userFigurineToken.owner,
      ],
      userFigurineTokenIds: [userFigurineToken.id],
      characterIds: [userFigurineToken.figurine?.character?.id],
      payload: {
        type: UftOwnershipChangedType.DESTROYED,
        owner: userFigurineToken.owner,
        ownerPalId: ownerMembership?.palId || "",
        recipient: userFigurineToken.transferringTo || "",
        recipientPalId: recipientMembership?.palId || "",
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(userFigurineToken);

    return userFigurineToken;
  }

  /**
   * Open userFigurineToken
   * This endpoint allows opening a user figurine token, which means it will be revealed and its properties will be accessible.
   */
  @ApiOperation({ operationId: "openUserFigurineToken" })
  @ApiOkResponse({
    description: "The userFigurineToken has been transferred successfully.",
    type: UserFigurineToken,
  })
  @Post(":userFigurineTokenId/@open")
  async open(@Param("userFigurineTokenId") userFigurineTokenId: string) {
    const uft = await this.userFigurineTokenService.open(userFigurineTokenId);
    if (!uft)
      throw new NotFoundException({
        code: errCodes.USER_FIGURINE_TOKEN_NOT_FOUND,
        message: `UserFigurineToken ${userFigurineTokenId} not found.`,
        details: [
          {
            field: "userFigurineTokenId",
            message: `UserFigurineToken ${userFigurineTokenId} not found.`,
          },
        ],
      });
    return uft;
  }

  /**
   * Transfer userFigurineToken
   * This endpoint allows transferring a user figurine token to another user.
   */
  @ApiOperation({ operationId: "transferUserFigurineToken" })
  @ApiOkResponse({
    description: "The userFigurineToken has been transferred successfully.",
    type: UserFigurineToken,
  })
  @LogRecord({
    type: DeviceLogType.UFT_OWNERSHIP_CHANED,
  })
  @Post(":userFigurineTokenId/@transfer")
  async transfer(
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Body() dto: TransferUserFigurineTokenDto,
    @Res() res: Response,
  ) {
    const uft = await this.userFigurineTokenService.transfer(
      userFigurineTokenId,
      dto,
    );
    const owner = await this.membershipService.getByUId(uft.owner);

    const deviceLogContext: Omit<
      CreateDeviceLogUftChanedDto,
      "userId" | "source"
    > = {
      userIds: [uft.transferringTo || "", uft.owner],
      userFigurineTokenIds: [uft.id],
      characterIds: [uft.figurine?.character?.id],
      payload: {
        type: UftOwnershipChangedType.TRANSFERRING,
        owner: uft.owner,
        ownerPalId: owner?.palId || "",
        recipient: uft.transferringTo || "",
        recipientPalId: dto.palId,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(uft);

    return uft;
  }

  /**
   * Withdraw userFigurineToken
   * This endpoint allows withdrawing a user figurine token that is currently being transferred.
   */
  @ApiOperation({ operationId: "withdrawUserFigurineToken" })
  @ApiOkResponse({
    description: "The userFigurineToken has been withdrawn successfully.",
    type: UserFigurineToken,
  })
  @LogRecord({
    type: DeviceLogType.UFT_OWNERSHIP_CHANED,
  })
  @Post(":userFigurineTokenId/@withdraw")
  async withdraw(
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Res() res: Response,
  ) {
    const { transferringTo, updatedUserFigurineToken } =
      await this.userFigurineTokenService.withdraw(userFigurineTokenId);
    const owner = await this.membershipService.getByUId(
      updatedUserFigurineToken.owner,
    );
    const recipientMembership =
      await this.membershipService.getByUId(transferringTo);

    const deviceLogContext: Omit<
      CreateDeviceLogUftChanedDto,
      "userId" | "source"
    > = {
      userIds: [transferringTo || "", updatedUserFigurineToken.owner],
      userFigurineTokenIds: [updatedUserFigurineToken.id],
      characterIds: [updatedUserFigurineToken.figurine?.character?.id],
      payload: {
        type: UftOwnershipChangedType.TRANSFER_WITHDRAWN,
        owner: updatedUserFigurineToken.owner,
        ownerPalId: owner?.palId || "",
        recipient: transferringTo || "",
        recipientPalId: recipientMembership?.palId || "",
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(updatedUserFigurineToken);

    return updatedUserFigurineToken;
  }

  /**
   * Accept userFigurineToken
   */
  @ApiOperation({ operationId: "acceptUserFigurineToken" })
  @ApiOkResponse({
    description: "The userFigurineToken has been accepted successfully.",
    type: UserFigurineToken,
  })
  @LogRecord({
    type: DeviceLogType.UFT_OWNERSHIP_CHANED,
  })
  @Post(":userFigurineTokenId/@accept")
  async accept(
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Res() res: Response,
  ) {
    const { originalOwner, updatedUserFigurineToken } =
      await this.userFigurineTokenService.accept(userFigurineTokenId);
    const originalOwnerMembership =
      await this.membershipService.getByUId(originalOwner);
    const recipientMembership = await this.membershipService.getByUId(
      updatedUserFigurineToken.owner,
    );

    const deviceLogContext: Omit<
      CreateDeviceLogUftChanedDto,
      "userId" | "source"
    > = {
      userIds: [originalOwner, updatedUserFigurineToken.owner],
      userFigurineTokenIds: [updatedUserFigurineToken.id],
      characterIds: [updatedUserFigurineToken.figurine?.character?.id],
      payload: {
        type: UftOwnershipChangedType.TRANSFERED,
        owner: originalOwner,
        ownerPalId: originalOwnerMembership?.palId || "",
        recipient: updatedUserFigurineToken.owner,
        recipientPalId: recipientMembership?.palId || "",
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(updatedUserFigurineToken);

    return updatedUserFigurineToken;
  }

  /**
   * Reject userFigurineToken
   * This endpoint allows rejecting a user figurine token that is currently being transferred.
   */
  @ApiOperation({ operationId: "rejectUserFigurineToken" })
  @ApiOkResponse({
    description:
      "The userFigurineToken transfer has been rejected successfully.",
    type: UserFigurineToken,
  })
  @LogRecord({
    type: DeviceLogType.UFT_OWNERSHIP_CHANED,
  })
  @Post(":userFigurineTokenId/@reject")
  async reject(
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Res() res: Response,
  ) {
    const { transferringTo, updatedUserFigurineToken } =
      await this.userFigurineTokenService.reject(userFigurineTokenId);
    const owner = await this.membershipService.getByUId(
      updatedUserFigurineToken.owner,
    );
    const recipientMembership =
      await this.membershipService.getByUId(transferringTo);

    const deviceLogContext: Omit<
      CreateDeviceLogUftChanedDto,
      "userId" | "source"
    > = {
      userIds: [transferringTo, updatedUserFigurineToken.owner],
      userFigurineTokenIds: [updatedUserFigurineToken.id],
      characterIds: [updatedUserFigurineToken.figurine?.character?.id],
      payload: {
        type: UftOwnershipChangedType.TRANSFER_REJECT,
        owner: updatedUserFigurineToken.owner,
        ownerPalId: owner?.palId || "",
        recipient: transferringTo,
        recipientPalId: recipientMembership?.palId || "",
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(updatedUserFigurineToken);

    return updatedUserFigurineToken;
  }
}
