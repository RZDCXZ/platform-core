import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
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
import { Response } from "express";

import { BaseDeleteDto } from "src/common/base-delete.dto";
import {
  ProjectGuardModule,
  WithProjectGuard,
} from "src/project/project.guard";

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
  @WithProjectGuard({
    module: ProjectGuardModule.RECIPIENT,
    checkDeleted: true,
  })
  @Post()
  async create(@Body() createDto: CreateRecipientDto) {
    return await this.recipientService.create(createDto);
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
    return await this.recipientService.get(searchCriteria);
  }

  /**
   * Update recipient
   */
  @ApiOperation({ operationId: "updateRecipient" })
  @ApiOkResponse({
    description: "Update recipient.",
    type: Recipient,
  })
  @WithProjectGuard({
    module: ProjectGuardModule.RECIPIENT,
    checkDeleted: true,
  })
  @Patch(":recipientId")
  async update(
    @Param("recipientId") recipientId: string,
    @Body() updateDto: UpdateRecipientDto,
  ) {
    return await this.recipientService.update(recipientId, updateDto);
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
    @Req() req: Request,
  ) {
    const dto = req.body as BaseDeleteDto;
    await this.recipientService.delete(recipientId, dto);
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

  /**
   * Upsert recipient
   */
  @ApiOperation({ operationId: "upsertRecipient" })
  @ApiOkResponse({
    description: "Upsert recipient (create or update).",
    type: Recipient,
  })
  @WithProjectGuard({
    module: ProjectGuardModule.RECIPIENT,
    checkDeleted: true,
  })
  @Post("upsert")
  async upsert(@Body() upsertDto: CreateRecipientDto) {
    return await this.recipientService.upsert(upsertDto);
  }
}
