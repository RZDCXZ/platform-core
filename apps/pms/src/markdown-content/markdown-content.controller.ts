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

import { CreateMarkdownContentDto } from "./dto/create-markdown-content.dto";
import { ListMarkdownContentQuery } from "./dto/list-markdown-content.dto";
import { UpdateMarkdownContentDto } from "./dto/update-markdown-content.dto";
import { MarkdownContent } from "./entities/markdown-content.entity";
import { MarkdownContentService } from "./markdown-content.service";

@ApiTags("markdown-content")
@ApiBearerAuth()
@Controller("markdown-contents")
export class MarkdownContentController {
  constructor(
    private readonly markdownContentService: MarkdownContentService,
  ) {}

  /**
   * Create markdown content
   */
  @ApiOperation({ operationId: "createMarkdownContent" })
  @ApiCreatedResponse({
    description: "The markdown content has been successfully created.",
    type: MarkdownContent,
  })
  @Post()
  create(@Body() createDto: CreateMarkdownContentDto) {
    return this.markdownContentService.create(createDto);
  }

  /**
   * List markdown contents
   */
  @ApiOperation({ operationId: "listMarkdownContents" })
  @ApiOkResponse({
    description: "A paged array of markdown content.",
    type: [MarkdownContent],
  })
  @Get()
  async list(@Query() query: ListMarkdownContentQuery, @Res() res: Response) {
    const data = await this.markdownContentService.list(query);

    if (query._count) {
      const count = await this.markdownContentService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find markdown content by id
   */
  @ApiOperation({ operationId: "getMarkdownContent" })
  @ApiOkResponse({
    description: "The markdown content with expected id.",
    type: MarkdownContent,
  })
  @Get(":markdownContentId")
  async get(@Param("markdownContentId") markdownContentId: string) {
    const markdownContent =
      await this.markdownContentService.get(markdownContentId);
    if (!markdownContent)
      throw new NotFoundException({
        code: errCodes.DEVICE_MANUFACTURE_NOT_FOUND,
        message: `Markdown content ${markdownContentId} not found.`,
        details: [
          {
            message: `Markdown content ${markdownContentId} not found.`,
            field: "markdownContentId",
          },
        ],
      });
    return markdownContent;
  }

  /**
   * Update markdown content
   */
  @ApiOperation({ operationId: "updateMarkdownContent" })
  @ApiOkResponse({
    description: "The markdown content has been updated.",
    type: MarkdownContent,
  })
  @Patch(":markdownContentId")
  async update(
    @Param("markdownContentId") markdownContentId: string,
    @Body() updateDto: UpdateMarkdownContentDto,
  ) {
    const markdownContent = await this.markdownContentService.update(
      markdownContentId,
      updateDto,
    );
    if (!markdownContent)
      throw new NotFoundException({
        code: errCodes.DEVICE_MANUFACTURE_NOT_FOUND,
        message: `Markdown content ${markdownContentId} not found.`,
        details: [
          {
            message: `Markdown content ${markdownContentId} not found.`,
            field: "markdownContentId",
          },
        ],
      });
    return markdownContent;
  }

  /**
   * Delete markdown content
   */
  @ApiOperation({ operationId: "deleteMarkdownContent" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":markdownContentId")
  async delete(@Param("markdownContentId") markdownContentId: string) {
    await this.markdownContentService.delete(markdownContentId);
  }
}
