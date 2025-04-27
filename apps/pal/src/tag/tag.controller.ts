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

import { CreateTagDto } from "./dto/create-tag.dto";
import { ListTagQuery } from "./dto/list-tag.dto";
import { UpdateTagDto } from "./dto/update-tag.dto";
import { Tag } from "./entities/tag.entity";
import { TagService } from "./tag.service";

@ApiTags("tags")
@ApiBearerAuth()
@Controller("tags")
export class TagController {
  constructor(private readonly tagService: TagService) {}

  /**
   * Create tag
   */
  @ApiOperation({ operationId: "createTag" })
  @ApiCreatedResponse({
    description: "The tag has been successfully created.",
    type: Tag,
  })
  @Post()
  create(@Body() createDto: CreateTagDto) {
    return this.tagService.create(createDto);
  }

  /**
   * List tags
   */
  @ApiOperation({ operationId: "listTags" })
  @ApiOkResponse({
    description: "A paged array of tag.",
    type: [Tag],
  })
  @Get()
  async list(@Query() query: ListTagQuery, @Res() res: Response) {
    const data = await this.tagService.list(query);

    if (query._count) {
      const count = await this.tagService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find tag by id
   */
  @ApiOperation({ operationId: "getTag" })
  @ApiOkResponse({
    description: "The tag with expected id.",
    type: Tag,
  })
  @Get(":tagId")
  async get(@Param("tagId") tagId: string) {
    const tag = await this.tagService.get(tagId);
    if (!tag)
      throw new NotFoundException({
        code: errCodes.TAG_NOT_FOUND,
        message: `Tag ${tagId} not found.`,
        details: [
          {
            field: "tagId",
            message: `Tag ${tagId} not found.`,
          },
        ],
      });
    return tag;
  }

  /**
   * Update tag
   */
  @ApiOperation({ operationId: "updateTag" })
  @ApiOkResponse({
    description: "The tag updated.",
    type: Tag,
  })
  @Patch(":tagId")
  async update(@Param("tagId") tagId: string, @Body() updateDto: UpdateTagDto) {
    const tag = await this.tagService.update(tagId, updateDto);
    if (!tag)
      throw new NotFoundException({
        code: errCodes.TAG_NOT_FOUND,
        message: `tag ${tagId} not found.`,
        details: [
          {
            field: "tagId",
            message: `Tag ${tagId} not found.`,
          },
        ],
      });
    return tag;
  }

  /**
   * Delete tag
   */
  @ApiOperation({ operationId: "deleteTag" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":tagId")
  async delete(@Param("tagId") tagId: string) {
    await this.tagService.delete(tagId);
  }
}
