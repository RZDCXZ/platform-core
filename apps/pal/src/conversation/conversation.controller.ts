import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { get } from 'lodash';

import { errCodes } from 'src/common';
import {
  DeviceLog,
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from 'src/device-log';
import { VirtualDeviceService } from 'src/virtual-device';

import {
  ConversationType,
  CreateConversationDto,
} from './dto/create-conversation.dto';
import { ListConversationQuery } from './dto/list-conversation.dto';

@ApiTags('conversations')
@ApiBearerAuth()
@Controller('conversations')
export class ConversationController {
  constructor(
    private readonly deviceLogServcice: DeviceLogService,
    private readonly virtualDeviceService: VirtualDeviceService,
  ) {}

  /**
   * Create conversation
   */
  @ApiOperation({ operationId: 'createConversation' })
  @ApiCreatedResponse({
    description: 'The conversation has been successfully created.',
    type: DeviceLog,
  })
  @Post()
  async create(@Body() createDto: CreateConversationDto) {
    const deviceLog = await this.deviceLogServcice.create({
      ...createDto,
      source: DeviceLogSource.AIOT,
      type: DeviceLogType[createDto.type],
    });
    if (
      (createDto.type === ConversationType.AIOT_INPUT_MESSAGE ||
        createDto.type === ConversationType.AITO_OUTPUT_MESSAGE) &&
      createDto.payload
    ) {
      try {
        const payloadObj = JSON.parse(createDto.payload);
        const vid = get(payloadObj, 'virtualDeviceId');
        const durationMilliSec = get(payloadObj, 'durationMilliSec');
        if (vid) {
          await this.virtualDeviceService.updateChatStatistics(
            vid,
            durationMilliSec && typeof durationMilliSec === 'number'
              ? durationMilliSec
              : 0,
          );
        }
      } catch (error) {
        console.error(error);
      }
    }
    return deviceLog;
  }

  /**
   * List conversations
   */
  @ApiOperation({ operationId: 'listConversations' })
  @ApiOkResponse({
    description: 'A paged array of conversation.',
    type: [DeviceLog],
  })
  @Get()
  async list(@Query() query: ListConversationQuery, @Res() res: Response) {
    const count = await this.deviceLogServcice.count({
      ...query,
      source: DeviceLogSource.AIOT,
    });
    const data = await this.deviceLogServcice.list({
      ...query,
      source: DeviceLogSource.AIOT,
    });
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Find conversation by id
   */
  @ApiOperation({ operationId: 'getConversation' })
  @ApiOkResponse({
    description: 'The conversation with expected id.',
    type: DeviceLog,
  })
  @Get(':conversationId')
  async get(@Param('conversationId') conversationId: string) {
    const conversation = await this.deviceLogServcice.get(conversationId);
    if (!conversation || conversation.source !== DeviceLogSource.AIOT)
      throw new NotFoundException({
        code: errCodes.CONVERSATION_NOT_FOUND,
        message: `conversation ${conversationId} not found.`,
        details: [
          {
            field: 'conversationId',
            message: `conversation ${conversationId} not found.`,
          },
        ],
      });
    return conversation;
  }

  /**
   * Delete conversation
   */
  @ApiOperation({ operationId: 'deleteConversation' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':conversationId')
  async delete(@Param('conversationId') conversationId: string) {
    const conversation = await this.deviceLogServcice.get(conversationId);
    if (!conversation || conversation.source !== DeviceLogSource.AIOT)
      throw new NotFoundException({
        code: errCodes.CONVERSATION_NOT_FOUND,
        message: `conversation ${conversationId} not found.`,
        details: [
          {
            field: 'conversationId',
            message: `conversation ${conversationId} not found.`,
          },
        ],
      });
    await this.deviceLogServcice.delete(conversationId);
  }
}
