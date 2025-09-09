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

import { CreateVoiceDto } from "./dto/create-voice.dto";
import { ListVoiceQuery } from "./dto/list-voice.dto";
import { UpdateVoiceDto } from "./dto/update-voice.dto";
import { Voice } from "./entities/voice.entity";
import { VoiceService } from "./voice.service";

@ApiTags("voices")
@ApiBearerAuth()
@Controller("voices")
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  /**
   * Create voice
   */
  @ApiOperation({ operationId: "createVoice" })
  @ApiCreatedResponse({
    description: "The voice has been successfully created.",
    type: Voice,
  })
  @Post()
  create(@Body() createDto: CreateVoiceDto) {
    return this.voiceService.create(createDto);
  }

  /**
   * List voices
   */
  @ApiOperation({ operationId: "listVoices" })
  @ApiOkResponse({
    description: "A paged array of voices.",
    type: [Voice],
  })
  @Get()
  async list(@Query() query: ListVoiceQuery, @Res() res: Response) {
    const data = await this.voiceService.list(query);

    if (query._count) {
      const count = await this.voiceService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find voice by id
   */
  @ApiOperation({ operationId: "getVoice" })
  @ApiOkResponse({
    description: "The Voice with expected id.",
    type: Voice,
  })
  @Get(":voiceId")
  async get(@Param("voiceId") voiceId: string) {
    const voice = await this.voiceService.get(voiceId);
    if (!voice)
      throw new NotFoundException({
        code: errCodes.VOICE_NOT_FOUND,
        message: `Voice ${voiceId} not found.`,
        details: [
          {
            field: "voiceId",
            message: `Voice ${voiceId} not found.`,
          },
        ],
      });
    return voice;
  }

  /**
   * Update voice
   */
  @ApiOperation({ operationId: "updateVoice" })
  @ApiOkResponse({
    description: "The voice updated.",
    type: Voice,
  })
  @Patch(":voiceId")
  async update(
    @Param("voiceId") voiceId: string,
    @Body() updateDto: UpdateVoiceDto,
  ) {
    const voice = await this.voiceService.update(voiceId, updateDto);
    if (!voice)
      throw new NotFoundException({
        code: errCodes.VOICE_NOT_FOUND,
        message: `Voice ${voiceId} not found.`,
        details: [
          {
            field: "voiceId",
            message: `Voice ${voiceId} not found.`,
          },
        ],
      });
    return voice;
  }

  /**
   * Delete Voice
   */
  @ApiOperation({ operationId: "deleteVoice" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":voiceId")
  async delete(@Param("voiceId") voiceId: string) {
    await this.voiceService.delete(voiceId);
  }

  /**
   * switchTunedLLM
   */
  @ApiOperation({ operationId: "voiceSwitchTtsModel" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":voiceId/@switchTtsModel")
  async switchTtsModel(@Param("voiceId") voiceId: string) {
    await this.voiceService.switchTtsModel(voiceId);
  }
}
