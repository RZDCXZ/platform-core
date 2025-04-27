import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Res,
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

import { CreatePalUserDto } from "./dto/create-user.dto";
import { ListPalUserQuery } from "./dto/list-user.dto";
import { UpdatePalUserDto } from "./dto/update-user.dto";
import { PalUser } from "./entities/user.entity";
import { UserService } from "./user.service";

@ApiTags("users")
@ApiBearerAuth()
@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * Create user
   */
  @ApiOperation({ operationId: "createUser" })
  @ApiCreatedResponse({
    description: "The user has been successfully created.",
    type: PalUser,
  })
  @Post()
  create(@Body() createDto: CreatePalUserDto) {
    return this.userService.create(createDto);
  }

  /**
   * List users
   */
  @ApiOperation({ operationId: "listUsers" })
  @ApiOkResponse({
    description: "A paged array of users.",
    type: [PalUser],
  })
  @Get()
  async list(@Query() query: ListPalUserQuery, @Res() res: Response) {
    const { count, list } = await this.userService.list(query);
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }

  /**
   * Find user by id
   */
  @ApiOperation({ operationId: "getUser" })
  @ApiOkResponse({
    description: "The user with expected id.",
    type: PalUser,
  })
  @Get(":userId")
  async get(@Param("userId") userId: string) {
    return await this.userService.get(userId);
  }

  /**
   * Update user
   */
  @ApiOperation({ operationId: "updateUser" })
  @ApiOkResponse({
    description: "The user updated.",
    type: PalUser,
  })
  @Patch(":userId")
  async update(
    @Param("userId") userId: string,
    @Body() updateDto: UpdatePalUserDto,
  ) {
    return await this.userService.update(userId, updateDto);
  }

  /**
   * Delete user
   */
  @ApiOperation({ operationId: "deleteUser" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":userId")
  async delete(@Param("userId") userId: string) {
    await this.userService.delete(userId);
  }
}
