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

import { CreateTunedLLMDto } from "./dto/create-tuned-llm.dto";
import { ListTunedLLMQuery } from "./dto/list-tuned-llm.dto";
import { UpdateTunedLLMDto } from "./dto/update-tuned-llm.dto";
import { TunedLLM, TunedLLMSecrets } from "./entities/tuned-llm.entity";
import { TunedLLMService } from "./tuned-llm.service";

@ApiTags("tuned-llms")
@ApiBearerAuth()
@Controller("tuned-llms")
export class TunedLLMController {
  constructor(private readonly tunedLLMService: TunedLLMService) {}

  /**
   * Create tunedLLM
   */
  @ApiOperation({ operationId: "createTunedLLM" })
  @ApiCreatedResponse({
    description: "The tunedLLM has been successfully created.",
    type: TunedLLM,
  })
  @Post()
  create(@Body() createDto: CreateTunedLLMDto) {
    return this.tunedLLMService.create(createDto);
  }

  /**
   * List tunedLLM
   */
  @ApiOperation({ operationId: "listTunedLLM" })
  @ApiOkResponse({
    description: "A paged array of tunedLLM.",
    type: [TunedLLM],
  })
  @Get()
  async list(@Query() query: ListTunedLLMQuery, @Res() res: Response) {
    const data = await this.tunedLLMService.list(query);

    if (query._count) {
      const count = await this.tunedLLMService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find tunedLLM by id
   */
  @ApiOperation({ operationId: "getTunedLLM" })
  @ApiOkResponse({
    description: "The tunedLLM with expected id.",
    type: TunedLLM,
  })
  @Get(":tunedLLMIdOrKey")
  async get(@Param("tunedLLMIdOrKey") tunedLLMIdOrKey: string) {
    const tunedLLM = await this.tunedLLMService.getByKeyOrId(tunedLLMIdOrKey);
    if (!tunedLLM)
      throw new NotFoundException({
        code: errCodes.TUNED_LLM_NOT_FOUND,
        message: `TunedLLM ${tunedLLMIdOrKey} not found.`,
        details: [
          {
            field: "tunedLLMId",
            message: `TunedLLM ${tunedLLMIdOrKey} not found.`,
          },
        ],
      });
    return tunedLLM;
  }

  /**
   * Update tunedLLM
   */
  @ApiOperation({ operationId: "updateTunedLLM" })
  @ApiOkResponse({
    description: "The tunedLLM updated.",
    type: TunedLLM,
  })
  @Patch(":tunedLLMId")
  async update(
    @Param("tunedLLMId") tunedLLMId: string,
    @Body() updateDto: UpdateTunedLLMDto,
  ) {
    const tunedLLM = await this.tunedLLMService.update(tunedLLMId, updateDto);
    if (!tunedLLM)
      throw new NotFoundException({
        code: errCodes.TUNED_LLM_NOT_FOUND,
        message: `TunedLLM ${tunedLLMId} not found.`,
        details: [
          {
            field: "tunedLLMId",
            message: `TunedLLM ${tunedLLMId} not found.`,
          },
        ],
      });
    return tunedLLM;
  }

  /**
   * Delete tunedLLM
   */
  @ApiOperation({ operationId: "deleteTunedLLM" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":tunedLLMId")
  async delete(@Param("tunedLLMId") tunedLLMId: string) {
    await this.tunedLLMService.delete(tunedLLMId);
  }

  /**
   * Safe delete tunedLLM (check references first)
   */
  @ApiOperation({ operationId: "safeDeleteTunedLLM" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":tunedLLMId/@safe-delete")
  async safeDelete(@Param("tunedLLMId") tunedLLMId: string) {
    await this.tunedLLMService.safeDelete(tunedLLMId);
  }

  /**
   * Get a tunedLLM's secrets
   */
  @ApiOperation({ operationId: "getTunedLLMSecrets" })
  @ApiOkResponse({
    description: "The tunedLLM with expected id.",
    type: TunedLLMSecrets,
  })
  @Get(":tunedLLMId/secrets")
  async getSecrets(
    @Param("tunedLLMId") tunedLLMId: string,
  ): Promise<TunedLLMSecrets> {
    const tunedLLM = await this.tunedLLMService.getWithSecrets(tunedLLMId);
    if (!tunedLLM)
      throw new NotFoundException({
        code: errCodes.TTS_MODEL_NOT_FOUND,
        message: `TtsModel ${tunedLLMId} not found.`,
        details: [
          {
            field: "tunedLLMId",
            message: `TtsModel ${tunedLLMId} not found.`,
          },
        ],
      });
    return {
      secrets: tunedLLM.secrets,
    };
  }
}
