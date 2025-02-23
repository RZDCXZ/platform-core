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
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { lodash } from '@repo/ts-utils/lodash';

import { errCodes } from 'src/common';
import {
  DeviceLog,
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from 'src/device-log';
import { Sort } from 'src/device-log/dto/list-device-log-by-timeline.dto';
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
    private readonly deviceLogService: DeviceLogService,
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
    const deviceLog = await this.deviceLogService.create({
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
        const vid = lodash.get(payloadObj, 'virtualDeviceId');
        const durationMilliSec = lodash.get(payloadObj, 'durationMilliSec');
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
  async list(@Query() query: ListConversationQuery) {
    const {
      _sort = Sort.CREATE_AT_DESC,
      createAt_gt = new Date(0),
      createAt_lt = new Date(),
      ...rest
    } = query;
    const data = this.deviceLogService.listByTimeline({
      _sort,
      createAt_gt,
      createAt_lt,
      ...rest,
      source: DeviceLogSource.AIOT,
    });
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
    const conversation = await this.deviceLogService.get(conversationId);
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
   * Find conversation from backup
   */
  @ApiOperation({ operationId: 'getConversationFromBackup' })
  @ApiOkResponse({
    description: 'The conversation from backup with expected id.',
    type: DeviceLog,
  })
  @Get('backups/:deviceLogBackupId/device-logs/:deviceLogId')
  async getFromBackup(
    @Param('deviceLogBackupId') deviceLogBackupId: string,
    @Param('deviceLogId') deviceLogId: string,
  ) {
    const conversation = await this.deviceLogService.getRecordByBackupId(
      deviceLogBackupId,
      deviceLogId,
    );
    if (!conversation || conversation.source !== DeviceLogSource.AIOT)
      throw new NotFoundException({
        code: errCodes.CONVERSATION_NOT_FOUND,
        message: `conversation ${deviceLogId} from backups ${deviceLogBackupId} not found.`,
        details: [
          {
            field: 'deviceLogBackupId',
            message: `conversation ${deviceLogId} from backups ${deviceLogBackupId} not found.`,
          },
          {
            field: 'deviceLogId',
            message: `conversation ${deviceLogId} from backups ${deviceLogBackupId} not found.`,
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
    const conversation = await this.deviceLogService.get(conversationId);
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
    await this.deviceLogService.delete(conversationId);
  }
}
