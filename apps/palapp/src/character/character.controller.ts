import { CacheTTL } from '@nestjs/cache-manager';
import {
  Controller,
  Get,
  Param,
  Query,
  Request,
  Res,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

import { RequestWithPassport } from 'src/auth';
import { PalAppChatTopic } from 'src/chat-topic';
import {
  ListWithTotalHeaderInterceptor,
  SetCacheInterceptor,
} from 'src/common';
import { settings } from 'src/config';

import { CharacterService } from './character.service';
import { PalAppListCharacterQuery as PalAppListCharacterQueryByPolicy } from './dto/list-character-by-policy.dto';
import { PalAppListCharacterQuery } from './dto/list-character.dto';
import { PalAppCharacter } from './entities/character.entity';

@ApiTags('characters')
@ApiBearerAuth()
@Controller('characters')
export class CharacterController {
  constructor(private readonly characterService: CharacterService) {}

  /**
   * List characters with policy
   */
  @ApiOperation({ operationId: 'listCharactersByPolicy' })
  @ApiOkResponse({
    description: 'A paged array of characters.',
    type: [PalAppCharacter],
  })
  @UseInterceptors(ListWithTotalHeaderInterceptor, SetCacheInterceptor)
  @CacheTTL(settings.response.cache.ttl)
  @Get('@byPolicy')
  async listByPolicy(
    @Query() query: PalAppListCharacterQueryByPolicy,
    @Request() req: RequestWithPassport,
  ) {
    const ns = req.user.ns;
    return await this.characterService.listByPolicy(query, ns);
  }

  /**
   * List characters
   */
  @ApiOperation({ operationId: 'listCharacters' })
  @ApiOkResponse({
    description: 'A paged array of characters.',
    type: [PalAppCharacter],
  })
  @UseInterceptors(ListWithTotalHeaderInterceptor, SetCacheInterceptor)
  @CacheTTL(settings.response.cache.ttl)
  @Get()
  async list(@Query() query: PalAppListCharacterQuery) {
    return await this.characterService.list(query);
  }

  /**
   * Find character by id
   */
  @ApiOperation({ operationId: 'getCharacter' })
  @ApiOkResponse({
    description: 'The character with expected id.',
    type: PalAppCharacter,
  })
  @UseInterceptors(SetCacheInterceptor)
  @CacheTTL(settings.response.cache.ttl)
  @Get(':characterId')
  async get(@Param('characterId') characterId: string) {
    return await this.characterService.get(characterId);
  }

  /**
   * Find chatTopics by characterId
   */
  @ApiOperation({ operationId: 'getCharacterChatTopics' })
  @ApiOkResponse({
    description: 'The chatTopics of character',
    type: [PalAppChatTopic],
  })
  @Get(':characterId/chat-topics')
  async getCharacterChatTopics(
    @Param('characterId') characterId: string,
    @Res() res: Response,
  ) {
    const { list, count } =
      await this.characterService.getCharacterChatTopics(characterId);
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }
}
