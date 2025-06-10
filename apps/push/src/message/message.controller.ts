import {
  Body,
  Controller,
  Post,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import { ProjectGuardModule, WithProjectGuard } from "../project/project.guard";
import { CreateMessageDto } from "./dto/create-message.dto";
import { Message } from "./entities/message.entity";
import { MessageService } from "./message.service";

@ApiTags("message")
@ApiBearerAuth()
@Controller("message")
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  /**
   * Create message
   */
  @ApiOperation({ operationId: "createMessage" })
  @ApiCreatedResponse({
    description: "Create message.",
    type: Message,
  })
  @WithProjectGuard({
    module: ProjectGuardModule.MESSAGE,
    checkDeleted: true,
  })
  @Post()
  async create(@Body() createDto: CreateMessageDto) {
    const message = await this.messageService.create(createDto);
    return message;
  }
} 