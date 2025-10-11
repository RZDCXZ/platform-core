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
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { ByWhoInterceptor } from "@repo/shared-module/auth/by-who.interceptor";
import { Response } from "express";

import { errCodes } from "src/common";

import { DigitalContentDraftService } from "./digital-content-draft.service";
import { AssignToDigitalContentDraftDto } from "./dto/assignto-digital-content-draft.dto";
import { CreateDigitalContentDraftDto } from "./dto/create-digital-content-draft.dto";
import { ListDigitalContentDraftQuery } from "./dto/list-digital-content-draft.dto";
import { SuggestTagsDto } from "./dto/suggest-tags.dto";
import { UpdateStatusDto } from "./dto/update-digital-content-draft-status.dto";
import { UpdateDigitalContentDraftDto } from "./dto/update-digital-content-draft.dto";
import { DigitalContentDraft } from "./entities/digital-content-draft.entity";

@ApiTags("digitalContentDraft")
@ApiBearerAuth()
@Controller("digital-content-drafts")
@UseInterceptors(ByWhoInterceptor)
export class DigitalContentDraftController {
  constructor(
    private readonly digitalContentDraftService: DigitalContentDraftService,
  ) {}

  /**
   * Create digitalContentDraft
   */
  @ApiOperation({ operationId: "createDigitalContentDraft" })
  @ApiCreatedResponse({
    description: "The digitalContentDraft has been successfully created.",
    type: DigitalContentDraft,
  })
  @Post()
  async create(@Body() createDto: CreateDigitalContentDraftDto) {
    return this.digitalContentDraftService.create(createDto);
  }

  /**
   * List digitalContentDrafts
   */
  @ApiOperation({ operationId: "listDigitalContentDraft" })
  @ApiOkResponse({
    description: "A paged array of digitalContentDraft.",
    type: [DigitalContentDraft],
  })
  @Get()
  async list(
    @Query() query: ListDigitalContentDraftQuery,
    @Res() res: Response,
  ) {
    const data = await this.digitalContentDraftService.list(query);

    if (query._count) {
      const count = await this.digitalContentDraftService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Get suggested tags
   */
  @ApiOperation({ operationId: "suggestTags" })
  @ApiOkResponse({
    description: "Get suggested tags list.",
    type: [String],
  })
  @Get("@suggestTags")
  async suggestTags(@Query() queryDto: SuggestTagsDto, @Res() res: Response) {
    const tags = await this.digitalContentDraftService.suggestTags(queryDto);

    if (queryDto._count) {
      const totalCount =
        await this.digitalContentDraftService.countSuggestTags(queryDto);
      res.set({ "X-Total-Count": totalCount.toString() }).json(tags);
    } else {
      res.json(tags);
    }
  }

  /**
   * Find digitalContentDraft by id
   */
  @ApiOperation({ operationId: "getDigitalContentDraft" })
  @ApiOkResponse({
    description: "The digitalContentDraft with expected id.",
    type: DigitalContentDraft,
  })
  @Get(":digitalContentDraftId")
  async get(@Param("digitalContentDraftId") digitalContentDraftId: string) {
    const digitalContentDraft = await this.digitalContentDraftService.get(
      digitalContentDraftId,
    );
    if (!digitalContentDraft)
      throw new NotFoundException({
        code: errCodes.DIGITAL_CONTENT_DRAFT_NOT_FOUND,
        message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
        details: [
          {
            field: "digitalContentDraftId",
            message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
          },
        ],
      });
    return digitalContentDraft;
  }

  /**
   * Update digitalContentDraft
   */
  @ApiOperation({ operationId: "updateDigitalContentDraft" })
  @ApiOkResponse({
    description: "The digitalContentDraft updated.",
    type: DigitalContentDraft,
  })
  @Patch(":digitalContentDraftId")
  async update(
    @Param("digitalContentDraftId") digitalContentDraftId: string,
    @Body() updateDto: UpdateDigitalContentDraftDto,
  ) {
    const digitalContentDraft = await this.digitalContentDraftService.update(
      digitalContentDraftId,
      updateDto,
    );
    if (!digitalContentDraft)
      throw new NotFoundException({
        code: errCodes.DIGITAL_CONTENT_DRAFT_NOT_FOUND,
        message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
        details: [
          {
            field: "digitalContentDraftId",
            message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
          },
        ],
      });
    return digitalContentDraft;
  }

  /**
   * Delete digitalContentDraft
   */
  @ApiOperation({ operationId: "deleteDigitalContentDraft" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":digitalContentDraftId")
  async delete(@Param("digitalContentDraftId") digitalContentDraftId: string) {
    await this.digitalContentDraftService.delete(digitalContentDraftId);
  }

  /**
   * Update digitalContentDraft status
   */
  @ApiOperation({ operationId: "updateDigitalContentDraftStatus" })
  @ApiOkResponse({
    description: "OK.",
    type: DigitalContentDraft,
  })
  @HttpCode(HttpStatus.OK)
  @Post(":digitalContentDraftId/@updateStatus")
  async updateStatus(
    @Param("digitalContentDraftId") digitalContentDraftId: string,
    @Body() updateDto: UpdateStatusDto,
  ) {
    const digitalContentDraft =
      await this.digitalContentDraftService.updateStatus(
        digitalContentDraftId,
        updateDto.status,
        updateDto.updateBy,
      );
    if (!digitalContentDraft)
      throw new NotFoundException({
        code: errCodes.DIGITAL_CONTENT_DRAFT_NOT_FOUND,
        message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
        details: [
          {
            field: "digitalContentDraftId",
            message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
          },
        ],
      });
    return digitalContentDraft;
  }
  /**
   * assign digital content draft to a user
   */
  @ApiOperation({ operationId: "assignDigitalContentDraft" })
  @ApiOkResponse({
    description: "DigitalContentDraft assigned to a user",
    type: DigitalContentDraft,
  })
  @HttpCode(HttpStatus.OK)
  @Post(":digitalContentDraftId/@assign")
  async assignTo(
    @Param("digitalContentDraftId") digitalContentDraftId: string,
    @Body() assignToDto: AssignToDigitalContentDraftDto,
  ) {
    const digitalContentDraft = await this.digitalContentDraftService.assignTo(
      digitalContentDraftId,
      assignToDto.assignTo,
      assignToDto.updateBy,
    );
    if (!digitalContentDraft)
      throw new NotFoundException({
        code: errCodes.DIGITAL_CONTENT_DRAFT_NOT_FOUND,
        message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
        details: [
          {
            field: "digitalContentDraftId",
            message: `DigitalContentDraft ${digitalContentDraftId} not found.`,
          },
        ],
      });
    return digitalContentDraft;
  }
}
