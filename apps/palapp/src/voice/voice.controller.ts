import { Controller, Get, Param, Query, Request, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { Cache } from "@repo/shared-module/common/cache.decorator";
import { Response } from "express";

import { settings } from "src/config";

import { PalAppListVoiceQuery } from "./dto/list-voice.dto";
import { PalAppVoice } from "./entities/voice.entity";
import { VoiceService } from "./voice.service";

@ApiTags("voices")
@ApiBearerAuth()
@Controller("voices")
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  /**
   * List voices
   */
  @ApiOperation({ operationId: "listVoices" })
  @ApiOkResponse({
    description: "A paged array of voices.",
    type: [PalAppVoice],
  })
  @Cache(true, settings.response.cache.ttl)
  @Get()
  async list(
    @Query() query: PalAppListVoiceQuery,
    @Request() req: RequestWithPassport,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ns = req.user.ns;
    const { count, list } = await this.voiceService.list(query, ns);
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }

  /**
   * Find voice by id
   */
  @ApiOperation({ operationId: "getVoice" })
  @ApiOkResponse({
    description: "The Voice with expected id.",
    type: PalAppVoice,
  })
  @Get(":voiceId")
  async get(@Param("voiceId") voiceId: string) {
    return await this.voiceService.get(voiceId);
  }
}
