import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Request,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { PalAppListUFTLogQuery } from "./dto/list-uft-log.dto";
import { PalAppListUserFigurineTokenQuery } from "./dto/list-user-figurine-token.dto";
import { RedeemUFTByCodeDto } from "./dto/redeem-uft-bty-code.dto";
import { PalAppTransferUserFigurineTokenDto } from "./dto/transfer-user-figurine-token.dto";
import { PalAppUFTLog } from "./entities/user-figurine-token-log.entity";
import { PalAppUserFigurineToken } from "./entities/user-figurine-token.entity";
import { UserFigurineTokenService } from "./user-figurine-token.service";

@ApiTags("UserFigurineToken")
@ApiBearerAuth()
@Controller("user-figurine-tokens")
export class UserFigurineTokenController {
  constructor(
    private readonly userFigurineTokenService: UserFigurineTokenService,
  ) {}

  /**
   *
   */
  @ApiOperation({ operationId: "listUserFigurineTokens" })
  @ApiOkResponse({
    description: "A paged array of user figurine tokens.",
    type: [PalAppUserFigurineToken],
  })
  @Get()
  async list(
    @Query() query: PalAppListUserFigurineTokenQuery,
    @Res() res: Response,
    @Request() req: RequestWithPassport,
  ) {
    const { count, list } = await this.userFigurineTokenService.list(
      req.user.subject,
      query,
    );
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }

  /**
   * Redeem User Figurine Token (UFT) by figurine card code.
   */
  @ApiOperation({ operationId: "redeemUFTByCode" })
  @ApiOkResponse({
    description: "Redeem uft by figurine card code.",
    type: PalAppUserFigurineToken,
  })
  @Post("@redeemByCode")
  async redeemByCode(
    @Request() req: RequestWithPassport,
    @Body() dto: RedeemUFTByCodeDto,
  ) {
    return await this.userFigurineTokenService.redeemByCode(
      req.user.subject,
      dto,
    );
  }

  /**
   * Find User Figurine Token (UFT) by id.
   */
  @ApiOperation({ operationId: "getUserFigurineToken" })
  @ApiOkResponse({
    description: "The user figurine token with expected id.",
    type: PalAppUserFigurineToken,
  })
  @Get(":userFigurineTokenId")
  async get(@Param("userFigurineTokenId") userFigurineTokenId: string) {
    return await this.userFigurineTokenService.get(userFigurineTokenId);
  }

  /**
   * Open User Figurine Token (UFT) to use it.
   */
  @ApiOperation({ operationId: "openUserFigurineToken" })
  @ApiOkResponse({
    description: "The user figurine token with expected id.",
    type: PalAppUserFigurineToken,
  })
  @Post(":userFigurineTokenId/@open")
  async open(
    @Request() req: RequestWithPassport,
    @Param("userFigurineTokenId") userFigurineTokenId: string,
  ) {
    return await this.userFigurineTokenService.open(
      req.user.subject,
      userFigurineTokenId,
    );
  }

  /**
   * Transfer User Figurine Token (UFT) to another user.
   */
  @ApiOperation({ operationId: "transferUserFigurineToken" })
  @ApiOkResponse({
    description: "The user figurine token with expected id.",
    type: PalAppUserFigurineToken,
  })
  @Post(":userFigurineTokenId/@transfer")
  async transfer(
    @Request() req: RequestWithPassport,
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Body() dto: PalAppTransferUserFigurineTokenDto,
  ) {
    return await this.userFigurineTokenService.transfer(
      req.user.subject,
      userFigurineTokenId,
      dto,
    );
  }

  /**
   * Withdraw User Figurine Token (UFT) from transfer.
   */
  @ApiOperation({ operationId: "withdrawUserFigurineToken" })
  @ApiOkResponse({
    description: "The user figurine token with expected id.",
    type: PalAppUserFigurineToken,
  })
  @Post(":userFigurineTokenId/@withdraw")
  async withdraw(
    @Request() req: RequestWithPassport,
    @Param("userFigurineTokenId") userFigurineTokenId: string,
  ) {
    return await this.userFigurineTokenService.withdraw(
      req.user.subject,
      userFigurineTokenId,
    );
  }

  /**
   * Accept User Figurine Token (UFT) transfer.
   */
  @ApiOperation({ operationId: "acceptUserFigurineToken" })
  @ApiOkResponse({
    description: "The user figurine token with expected id.",
    type: PalAppUserFigurineToken,
  })
  @Post(":userFigurineTokenId/@accept")
  async accept(
    @Request() req: RequestWithPassport,
    @Param("userFigurineTokenId") userFigurineTokenId: string,
  ) {
    return await this.userFigurineTokenService.accept(
      req.user.subject,
      userFigurineTokenId,
    );
  }

  /**
   * Reject User Figurine Token (UFT) transfer.
   */
  @ApiOperation({ operationId: "rejectUserFigurineToken" })
  @ApiOkResponse({
    description: "The user figurine token with expected id.",
    type: PalAppUserFigurineToken,
  })
  @Post(":userFigurineTokenId/@reject")
  async reject(
    @Request() req: RequestWithPassport,
    @Param("userFigurineTokenId") userFigurineTokenId: string,
  ) {
    return await this.userFigurineTokenService.reject(
      req.user.subject,
      userFigurineTokenId,
    );
  }

  /**
   * List logs of a User Figurine Token (UFT).
   */
  @ApiOperation({ operationId: "listUFTLogs" })
  @ApiOkResponse({
    description: "A paged array of user figurine token logs.",
    type: [PalAppUFTLog],
  })
  @Get(":userFigurineTokenId/logs")
  async listUFTLogs(
    @Request() req: RequestWithPassport,
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Query() query: PalAppListUFTLogQuery,
    @Res() res: Response,
  ) {
    const uft = await this.userFigurineTokenService.get(userFigurineTokenId);
    this.userFigurineTokenService.canView(req.user.subject, uft);
    const { list, count } = await this.userFigurineTokenService.listUftLogs(
      uft.id,
      req.user.subject,
      query,
    );
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }

  /**
   * Get a specific log of a User Figurine Token (UFT).
   */
  @ApiOperation({ operationId: "getUFTLog" })
  @ApiOkResponse({
    description: "The user figurine token log with expected id.",
    type: PalAppUFTLog,
  })
  @Get(":userFigurineTokenId/logs/:deviceLogId")
  async getUFTLog(
    @Request() req: RequestWithPassport,
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Param("deviceLogId") deviceLogId: string,
  ) {
    const uft = await this.userFigurineTokenService.get(userFigurineTokenId);
    this.userFigurineTokenService.canView(req.user.subject, uft);
    const deviceLog = await this.userFigurineTokenService.getUFTLog(
      userFigurineTokenId,
      deviceLogId,
    );
    return deviceLog;
  }

  /**
   * Get a specific log of a User Figurine Token (UFT) from backup.
   */
  @ApiOperation({ operationId: "getUFTLogFromBackup" })
  @ApiOkResponse({
    description: "The user figurine token log from backup with expected id.",
    type: PalAppUFTLog,
  })
  @Get(
    ":userFigurineTokenId/logs/backups/:deviceLogBackupId/device-logs/:deviceLogId",
  )
  async getUFTLogFromBackup(
    @Request() req: RequestWithPassport,
    @Param("userFigurineTokenId") userFigurineTokenId: string,
    @Param("deviceLogBackupId") deviceLogBackupId: string,
    @Param("deviceLogId") deviceLogId: string,
  ) {
    const uft = await this.userFigurineTokenService.get(userFigurineTokenId);
    this.userFigurineTokenService.canView(req.user.subject, uft);
    const deviceLog = await this.userFigurineTokenService.getUFTLogFromBackup(
      userFigurineTokenId,
      deviceLogBackupId,
      deviceLogId,
    );

    return deviceLog;
  }
}
