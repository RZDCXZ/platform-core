import {
  BadRequestException,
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
  Req,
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
import { lodash } from "@repo/ts-utils/lodash";
import { Response } from "express";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { Project } from "src/project/entities/project.entity";

import { CreateRecipientDto } from "./dto/create-recipient.dto";
import { ListRecipientQuery } from "./dto/list-recipient.dto";
import { UpdateRecipientDto } from "./dto/update-recipient.dto";
import { Recipient } from "./entities/recipient.entity";
import { RecipientService } from "./recipient.service";

@ApiTags("recipient")
@ApiBearerAuth()
@Controller("recipients")
export class RecipientController {
  constructor(private readonly recipientService: RecipientService) {}

  /**
   * Create recipient
   */
  @ApiOperation({ operationId: "createRecipient" })
  @ApiCreatedResponse({
    description: "Create recipient.",
    type: Recipient,
  })
  @Post()
  async create(@Req() req: Request, @Body() createDto: CreateRecipientDto) {
    const project = lodash.get(req, "state.project") as unknown as Project;
    if (project.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROJECT_DELETED,
        message: `Project ${createDto.projectId} is deleted`,
        details: [
          {
            field: "projectId",
            message: `Project ${createDto.projectId} is deleted`,
          },
        ],
      });
    }
    const recipient = await this.recipientService.create(createDto);
    return recipient;
  }

  /**
   * List recipients
   */
  @ApiOperation({ operationId: "listRecipients" })
  @ApiOkResponse({
    description: "List recipients.",
    type: [Recipient],
  })
  @Get()
  async list(@Query() query: ListRecipientQuery, @Res() res: Response) {
    const data = await this.recipientService.list(query);

    if (query._count) {
      const count = await this.recipientService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find recipient by searchCriteria
   */
  @ApiOperation({ operationId: "getRecipient" })
  @ApiOkResponse({
    description: "Get recipient by searchCriteria.",
    type: Recipient,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const recipient = await this.recipientService.get(searchCriteria);
    if (!recipient)
      throw new NotFoundException({
        code: errCodes.RECIPIENT_NOT_FOUND,
        message: `recipient ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `recipient ${searchCriteria} not found.`,
          },
        ],
      });
    return recipient;
  }
  /**
   * Update recipient
   */
  @ApiOperation({ operationId: "updateRecipient" })
  @ApiOkResponse({
    description: "Update recipient.",
    type: Recipient,
  })
  @Patch(":recipientId")
  async update(
    @Req() req: Request,
    @Param("recipientId") recipientId: string,
    @Body() updateDto: UpdateRecipientDto,
  ) {
    const project = lodash.get(req, "state.project") as unknown as Project;
    if (project && project.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROJECT_DELETED,
        message: `Project ${updateDto.projectId} is deleted`,
        details: [
          {
            field: "projectId",
            message: `Project ${updateDto.projectId} is deleted`,
          },
        ],
      });
    }

    const recipient = await this.recipientService.update(
      recipientId,
      updateDto,
    );
    if (!recipient)
      throw new NotFoundException({
        code: errCodes.RECIPIENT_NOT_FOUND,
        message: `recipient ${recipientId} not found.`,
        details: [
          {
            field: "recipientId",
            message: `recipient ${recipientId} not found.`,
          },
        ],
      });
    return recipient;
  }

  /**
   * Delete recipient
   */
  @ApiOperation({ operationId: "deleteRecipient" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":recipientId")
  async delete(
    @Param("recipientId") recipientId: string,
    @Body() deleteDto: BaseDeleteDto,
  ) {
    await this.recipientService.delete(recipientId, deleteDto);
  }

  /**
   * Sync recipient
   */
  @ApiOperation({ operationId: "syncRecipient" })
  @ApiOkResponse({
    description: "Sync recipient.",
    type: Recipient,
  })
  @Post("users/:userId/sync")
  async syncUser(@Param("userId") userId: string) {
    const recipient = await this.recipientService.syncUser(userId);
    if (!recipient)
      throw new NotFoundException({
        code: errCodes.RECIPIENT_NOT_FOUND,
        message: `recipient with userId ${userId} not found.`,
        details: [
          {
            field: "userId",
            message: `recipient with userId ${userId} not found.`,
          },
        ],
      });
    return recipient;
  }

  /**
   * restore recipient
   */
  @ApiOperation({ operationId: "restoreRecipient" })
  @ApiOkResponse({
    description: "Restore recipient.",
    type: Recipient,
  })
  @Post(":recipientId/@restore")
  async restore(@Param("recipientId") recipientId: string) {
    return this.recipientService.restore(recipientId);
  }
}
