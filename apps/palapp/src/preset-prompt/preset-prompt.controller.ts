import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { PalAppListPresetPromptQuery } from "./dto/list-preset-prompt.dto";
import { PalAppPresetPrompt } from "./entities/preset-prompt.entity";
import { PresetPromptService } from "./preset-prompt.service";

@ApiTags("preset-prompts")
@ApiBearerAuth()
@Controller("preset-prompts")
export class PresetPromptController {
  constructor(private readonly presetPromptService: PresetPromptService) {}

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
    type: [PalAppPresetPrompt],
  })
  @Get()
  async list(
    @Query() query: PalAppListPresetPromptQuery,
    @Res() res: Response,
  ) {
    const { count, list } = await this.presetPromptService.list(query);
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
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
    type: PalAppPresetPrompt,
  })
  @Get(":presetPromptId")
  async get(@Param("presetPromptId") presetPromptId: string) {
    return await this.presetPromptService.get(presetPromptId);
  }
}
