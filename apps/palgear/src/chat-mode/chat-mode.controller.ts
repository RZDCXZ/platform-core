import { Body, Controller, Get, Patch, Request } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { ChatModeService } from "./chat-mode.service";
import { ChangeChatModeDto } from "./dto/change-chat-mode.dto";
import { ChatMode } from "./entities/chat-mode.entity";

@ApiTags("chat-mode")
@ApiBearerAuth()
@Controller("chat-mode")
export class ChatModeController {
  constructor(private chatModeService: ChatModeService) {}

  /**
   * get chat mode of virtual device
   */
  @ApiOperation({ operationId: "getChatMode" })
  @ApiOkResponse({
    description: "The chat mode of virtual device.",
    type: ChatMode,
  })
  @Get()
  async get(@Request() req: RequestWithPassport) {
    const { uname: gearId } = req.user;
    return this.chatModeService.get(gearId);
  }

  /**
   * change virtualDevice chat mode
   */
  @ApiOperation({ operationId: "changeChatMode" })
  @ApiOkResponse({
    description: "The virtual device chat mode changed.",
    type: ChatMode,
  })
  @Patch()
  async changeChatMode(
    @Request() req: RequestWithPassport,
    @Body() changeChatModeDto: ChangeChatModeDto,
  ) {
    const { uname: gearId } = req.user;
    return await this.chatModeService.changeChatMode(gearId, changeChatModeDto);
  }
}
