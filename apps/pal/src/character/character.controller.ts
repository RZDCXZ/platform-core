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

import { errCodes } from "src/common";

import { CharacterService } from "./character.service";
import { CreateCharacterDto } from "./dto/create-character.dto";
import { ListCharacterQuery } from "./dto/list-character.dto";
import { UpdateCharacterDto } from "./dto/update-character.dto";
import { Character } from "./entities/character.entity";

@ApiTags("characters")
@ApiBearerAuth()
@Controller("characters")
export class CharacterController {
  constructor(private readonly characterService: CharacterService) {}

  /**
   * Create character
   */
  @ApiOperation({ operationId: "createCharacter" })
  @ApiCreatedResponse({
    description: "The character has been successfully created.",
    type: Character,
  })
  @Post()
  create(@Body() createDto: CreateCharacterDto) {
    return this.characterService.create(createDto);
  }

  /**
   * List characters
   */
  @ApiOperation({ operationId: "listCharacters" })
  @ApiOkResponse({
    description: "A paged array of characters.",
    type: [Character],
  })
  @Get()
  async list(@Query() query: ListCharacterQuery, @Res() res: Response) {
    const data = await this.characterService.list(query);

    if (query._count) {
      const count = await this.characterService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find character by id
   */
  @ApiOperation({ operationId: "getCharacter" })
  @ApiOkResponse({
    description: "The character with expected id.",
    type: Character,
  })
  @Get(":characterId")
  async get(@Param("characterId") characterId: string) {
    const character = await this.characterService.get(characterId);
    if (!character)
      throw new NotFoundException({
        code: errCodes.CHARACTER_NOT_FOUND,
        message: `Character ${characterId} not found.`,
        details: [
          {
            field: "characterId",
            message: `Character ${characterId} not found.`,
          },
        ],
      });
    return character;
  }

  /**
   * Update character
   */
  @ApiOperation({ operationId: "updateCharacter" })
  @ApiOkResponse({
    description: "The character updated.",
    type: Character,
  })
  @Patch(":characterId")
  async update(
    @Param("characterId") characterId: string,
    @Body() updateDto: UpdateCharacterDto,
  ) {
    const character = await this.characterService.update(
      characterId,
      updateDto,
    );
    if (!character)
      throw new NotFoundException({
        code: errCodes.CHARACTER_NOT_FOUND,
        message: `Character ${characterId} not found.`,
        details: [
          {
            field: "characterId",
            message: `Character ${characterId} not found.`,
          },
        ],
      });
    return character;
  }

  /**
   * Delete character
   */
  @ApiOperation({ operationId: "deleteCharacter" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":characterId")
  async delete(@Param("characterId") characterId: string) {
    await this.characterService.delete(characterId);
  }

  /**
   * switchTunedLLM
   */
  @ApiOperation({ operationId: "switchTunedLLM" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":characterId/@switchTunedLLM")
  async switchTunedLLM(@Param("characterId") characterId: string) {
    await this.characterService.switchTunedLLM(characterId);
  }

  /**
   * switchVoice
   */
  @ApiOperation({ operationId: "switchVoice" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":characterId/@switchVoice")
  async switchVoice(@Param("characterId") characterId: string) {
    await this.characterService.switchVoice(characterId);
  }
}
