import { Controller, Get, Param, Query, Request, Res } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

import { RequestWithPassport } from 'src/auth';

import { PalAppListVoiceQuery as PalAppListVoiceQueryByPolicy } from './dto/list-voice-by-policy.dto';
import { PalAppListVoiceQuery } from './dto/list-voice.dto';
import { PalAppVoice } from './entities/voice.entity';
import { VoiceService } from './voice.service';

@ApiTags('voices')
@ApiBearerAuth()
@Controller('voices')
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  /**
   * List voices with policy
   */
  @ApiOperation({ operationId: 'listVoicesByPolicy' })
  @ApiOkResponse({
    description: 'A paged array of voices.',
    type: [PalAppVoice],
  })
  @Get('@byPolicy')
  async listByPolicy(
    @Query() query: PalAppListVoiceQueryByPolicy,
    @Request() req: RequestWithPassport,
    @Res() res: Response,
  ) {
    const ns = req.user.ns;
    const { count, list } = await this.voiceService.listByPolicy(query, ns);
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * Find voice by id with policy
   */
  @ApiOperation({ operationId: 'getVoiceByPolicy' })
  @ApiOkResponse({
    description: 'The voice with expected id.',
    type: PalAppVoice,
  })
  @Get(':voiceId/@byPolicy')
  async getByPolicy(
    @Param('voiceId') voiceId: string,
    @Request() req: RequestWithPassport,
  ) {
    return await this.voiceService.getByPolicy(voiceId, req.user.ns);
  }

  /**
   * List voices
   */
  @ApiOperation({ operationId: 'listVoices' })
  @ApiOkResponse({
    description: 'A paged array of voices.',
    type: [PalAppVoice],
  })
  @Get()
  async list(@Query() query: PalAppListVoiceQuery, @Res() res: Response) {
    const { count, list } = await this.voiceService.list(query);
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * Find voice by id
   */
  @ApiOperation({ operationId: 'getVoice' })
  @ApiOkResponse({
    description: 'The Voice with expected id.',
    type: PalAppVoice,
  })
  @Get(':voiceId')
  async get(@Param('voiceId') voiceId: string) {
    return await this.voiceService.get(voiceId);
  }
}
