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

import { ByWhoInterceptor } from "src/auth/by-who.interceptor";
import { errCodes } from "src/common";

import { CreateUserFigurineTokenDto } from "./dto/create-user-figurine-token.dto";
import { ListUserFigurineTokenQuery } from "./dto/list-user-figurine-token.dto";
import { UpdateUserFigurineTokenDto } from "./dto/update-user-figurine-token.dto";
import { UserFigurineToken } from "./entities/user-figurine-token.entity";
import { UserFigurineTokenService } from "./user-figurine-token.service";

@ApiTags("user-figurine-tokens")
@ApiBearerAuth()
@Controller("user-figurine-tokens")
@UseInterceptors(ByWhoInterceptor)
export class UserFigurineTokenController {
  constructor(
    private readonly userFigurineTokenService: UserFigurineTokenService,
  ) {}

  /**
   * Create userFigurineToken
   */
  @ApiOperation({ operationId: "createUserFigurineToken" })
  @ApiCreatedResponse({
    description: "The userFigurineToken has been created successfully.",
    type: UserFigurineToken,
  })
  @Post()
  create(@Body() createDto: CreateUserFigurineTokenDto) {
    return this.userFigurineTokenService.create(createDto);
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
  @Delete(":userFigurineTokenId")
  async delete(@Param("userFigurineTokenId") userFigurineTokenId: string) {
    await this.userFigurineTokenService.delete(userFigurineTokenId);
  }
}
