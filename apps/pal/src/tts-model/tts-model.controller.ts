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

import { CreateTtsModelDto } from "./dto/create-tts-model.dto";
import { ListTtsModelQuery } from "./dto/list-tts-model.dto";
import { UpdateTtsModelDto } from "./dto/update-tts-model.dto";
import { TtsModel, TtsModelSecrets } from "./entities/tts-model.entity";
import { TtsModelService } from "./tts-model.service";

@ApiTags("tts-models")
@ApiBearerAuth()
@Controller("tts-models")
export class TtsModelController {
  constructor(private readonly ttsModelService: TtsModelService) {}

  /**
   * Create ttsModel
   */
  @ApiOperation({ operationId: "createTtsModel" })
  @ApiCreatedResponse({
    description: "The ttsModel has been successfully created.",
    type: TtsModel,
  })
  @Post()
  create(@Body() createDto: CreateTtsModelDto) {
    return this.ttsModelService.create(createDto);
  }

  /**
   * List ttsModels
   */
  @ApiOperation({ operationId: "listTtsModels" })
  @ApiOkResponse({
    description: "A paged array of ttsModels.",
    type: [TtsModel],
  })
  @Get()
  async list(@Query() query: ListTtsModelQuery, @Res() res: Response) {
    const data = await this.ttsModelService.list(query);

    if (query._count) {
      const count = await this.ttsModelService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find ttsModel by id
   */
  @ApiOperation({ operationId: "getTtsModel" })
  @ApiOkResponse({
    description: "The ttsModel with expected id.",
    type: TtsModel,
  })
  @Get(":ttsModelId")
  async get(@Param("ttsModelId") ttsModelId: string) {
    const ttsModel = await this.ttsModelService.get(ttsModelId);
    if (!ttsModel)
      throw new NotFoundException({
        code: errCodes.TTS_MODEL_NOT_FOUND,
        message: `TtsModel ${ttsModelId} not found.`,
        details: [
          {
            field: "ttsModelId",
            message: `TtsModel ${ttsModelId} not found.`,
          },
        ],
      });
    return ttsModel;
  }

  /**
   * Update ttsModel
   */
  @ApiOperation({ operationId: "updateTtsModel" })
  @ApiOkResponse({
    description: "The ttsModel updated.",
    type: TtsModel,
  })
  @Patch(":ttsModelId")
  async update(
    @Param("ttsModelId") ttsModelId: string,
    @Body() updateDto: UpdateTtsModelDto,
  ) {
    const ttsModel = await this.ttsModelService.update(ttsModelId, updateDto);
    if (!ttsModel)
      throw new NotFoundException({
        code: errCodes.TTS_MODEL_NOT_FOUND,
        message: `TtsModel ${ttsModelId} not found.`,
        details: [
          {
            field: "ttsModelId",
            message: `TtsModel ${ttsModelId} not found.`,
          },
        ],
      });
    return ttsModel;
  }

  /**
   * Delete ttsModel
   */
  @ApiOperation({ operationId: "deleteTtsModel" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":ttsModelId")
  async delete(@Param("ttsModelId") ttsModelId: string) {
    await this.ttsModelService.delete(ttsModelId);
  }

  /**
   * Safe delete ttsModel (check references first)
   */
  @ApiOperation({ operationId: "safeDeleteTtsModel" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":ttsModelId/@safe-delete")
  async safeDelete(@Param("ttsModelId") ttsModelId: string) {
    await this.ttsModelService.safeDelete(ttsModelId);
  }

  /**
   * Get a ttsModel's secrets
   */
  @ApiOperation({ operationId: "getTtsModelSecrets" })
  @ApiOkResponse({
    description: "The ttsModel with expected id.",
    type: TtsModelSecrets,
  })
  @Get(":ttsModelId/secrets")
  async getSecrets(
    @Param("ttsModelId") ttsModelId: string,
  ): Promise<TtsModelSecrets> {
    const ttsModel = await this.ttsModelService.getWithSecrets(ttsModelId);
    if (!ttsModel)
      throw new NotFoundException({
        code: errCodes.TTS_MODEL_NOT_FOUND,
        message: `TtsModel ${ttsModelId} not found.`,
        details: [
          {
            field: "ttsModelId",
            message: `TtsModel ${ttsModelId} not found.`,
          },
        ],
      });
    return {
      secrets: ttsModel.secrets,
    };
  }
}
