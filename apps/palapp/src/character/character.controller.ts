import { CacheTTL } from "@nestjs/cache-manager";
import {
  Controller,
  Get,
  Param,
  Query,
  Request,
  Res,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { Cache } from "@repo/shared-module/common/cache.decorator";
import { SetCacheInterceptor } from "@repo/shared-module/common/cache.interceptor";
import { Response } from "express";

import { settings } from "src/config";

import { CharacterService } from "./character.service";
import { PalAppListCharacterQuery } from "./dto/list-character.dto";
import { PalAppCharacter } from "./entities/character.entity";

@ApiTags("characters")
@ApiBearerAuth()
@Controller("characters")
export class CharacterController {
  constructor(private readonly characterService: CharacterService) {}

  /**
   * List characters
   */
  @ApiOperation({ operationId: "listCharacters" })
  @ApiOkResponse({
    description: "A paged array of characters.",
    type: [PalAppCharacter],
  })
  @Cache(true, settings.response.cache.ttl)
  @Get()
  async list(
    @Query() query: PalAppListCharacterQuery,
    @Request() req: RequestWithPassport,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ns = req.user.ns;
    const uid = req.user.subject;
    const { count, list } = await this.characterService.list(query, ns, uid);
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * Find character by id
   */
  @ApiOperation({ operationId: "getCharacter" })
  @ApiOkResponse({
    description: "The character with expected id.",
    type: PalAppCharacter,
  })
  @UseInterceptors(SetCacheInterceptor)
  @CacheTTL(settings.response.cache.ttl)
  @Get(":characterId")
  async get(@Param("characterId") characterId: string) {
    return await this.characterService.get(characterId);
  }
}
