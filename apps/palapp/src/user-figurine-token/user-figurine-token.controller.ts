import { Body, Controller, Get, Param, Post, Request } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import { RequestWithPassport } from "src/auth";

import { RedeemUFTByCodeDto } from "./dto/redeem-uft-bty-code.dto";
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
  @Get(":uftId")
  async get(@Param("uftId") uftId: string) {
    return await this.userFigurineTokenService.get(uftId);
  }
}
