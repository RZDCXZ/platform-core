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
import { CreatePresetPromptDto } from "@repo/shared-module/preset-prompt/dto/create-preset-prompt.dto";
import { ListPresetPromptQuery } from "@repo/shared-module/preset-prompt/dto/list-preset-prompt.dto";
import { UpdatePresetPromptDto } from "@repo/shared-module/preset-prompt/dto/update-preset-prompt.dto";
import { Response } from "express";

import { errCodes } from "src/common";

import { PresetPrompt } from "./entities/preset-prompt.entity";
import { PresetPromptService } from "./preset-prompt.service";

@ApiTags("preset-prompts")
@ApiBearerAuth()
@Controller("preset-prompts")
export class PresetPromptController {
  constructor(private readonly presetPromptService: PresetPromptService) {}

  /**
   * Create preset prompt
   *
   * @param createDto - The create preset prompt dto
   * @returns The created preset prompt
   */
  @ApiOperation({ operationId: "createPresetPrompt" })
  @ApiCreatedResponse({
    description: "The preset prompt has been successfully created.",
    type: PresetPrompt,
  })
  @Post()
  create(@Body() createDto: CreatePresetPromptDto) {
    return this.presetPromptService.create(createDto);
  }

  /**
   * List preset prompts
   *
   * @param query - The query parameters
   * @param res - The response
   * @returns The list of preset prompts
   */
  @ApiOperation({ operationId: "listPresetPrompts" })
  @ApiOkResponse({
    description: "A paged array of preset prompts.",
    type: [PresetPrompt],
  })
  @Get()
  async list(@Query() query: ListPresetPromptQuery, @Res() res: Response) {
    const data = await this.presetPromptService.list(query);

    if (query._count) {
      const count = await this.presetPromptService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Get preset prompt
   *
   * @param presetPromptId - The preset prompt id
   * @returns The preset prompt
   */
  @ApiOperation({ operationId: "getPresetPrompt" })
  @ApiOkResponse({
    description: "The preset prompt with expected id.",
    type: PresetPrompt,
  })
  @Get(":presetPromptId")
  async get(@Param("presetPromptId") presetPromptId: string) {
    const presetPrompt = await this.presetPromptService.get(presetPromptId);
    if (!presetPrompt)
      throw new NotFoundException({
        code: errCodes.PRESET_PROMPT_NOT_FOUND,
        message: `Preset prompt ${presetPromptId} not found.`,
        details: [
          {
            field: "presetPromptId",
            message: `Preset prompt ${presetPromptId} not found.`,
          },
        ],
      });
    return presetPrompt;
  }

  /**
   * Update preset prompt
   */
  @ApiOperation({ operationId: "updatePresetPrompt" })
  @ApiOkResponse({
    description: "The preset prompt updated.",
    type: PresetPrompt,
  })
  @Patch(":presetPromptId")
  async update(
    @Param("presetPromptId") presetPromptId: string,
    @Body() updateDto: UpdatePresetPromptDto,
  ) {
    const presetPrompt = await this.presetPromptService.update(
      presetPromptId,
      updateDto,
    );
    if (!presetPrompt)
      throw new NotFoundException({
        code: errCodes.PRESET_PROMPT_NOT_FOUND,
        message: `Preset ${presetPromptId} not found.`,
        details: [
          {
            field: "presetPromptId",
            message: `Preset ${presetPromptId} not found.`,
          },
        ],
      });
    return presetPrompt;
  }

  /**
   * Delete preset prompt
   */
  @ApiOperation({ operationId: "deletePresetPrompt" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":presetPromptId")
  async delete(@Param("presetPromptId") presetPromptId: string) {
    await this.presetPromptService.delete(presetPromptId);
  }
}
