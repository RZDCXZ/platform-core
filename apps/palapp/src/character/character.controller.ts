import { CacheTTL } from '@nestjs/cache-manager';
import { Controller, Get, Param, Query, UseInterceptors } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import {
  ListWithTotalHeaderInterceptor,
  SetCacheInterceptor,
} from 'src/common';
import { settings } from 'src/config';

import { CharacterService } from './character.service';
import { PalAppListCharacterQuery } from './dto/list-character.dto';
import { PalAppCharacter } from './entities/character.entity';

@ApiTags('characters')
@ApiBearerAuth()
@Controller('characters')
export class CharacterController {
  constructor(private readonly characterService: CharacterService) {}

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
}
