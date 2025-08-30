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

import { CreateLabelDto } from "./dto/create-label.dto";
import { ListLabelQuery } from "./dto/list-label.dto";
import { UpdateLabelDto } from "./dto/update-label.dto";
import { Label } from "./entities/label.entity";
import { LabelService } from "./label.service";

@ApiTags("labels")
@ApiBearerAuth()
@Controller("labels")
export class LabelController {
  constructor(private readonly labelService: LabelService) {}

  /**
   * Create label
   */
  @ApiOperation({ operationId: "createLabel" })
  @ApiCreatedResponse({
    description: "The label has been successfully created.",
    type: Label,
  })
  @Post()
  create(@Body() createDto: CreateLabelDto) {
    return this.labelService.create(createDto);
  }

  /**
   * List labels
   */
  @ApiOperation({ operationId: "listLabels" })
  @ApiOkResponse({
    description: "A paged array of label.",
    type: [Label],
  })
  @Get()
  async list(@Query() query: ListLabelQuery, @Res() res: Response) {
    const data = await this.labelService.list(query);

    if (query._count) {
      const count = await this.labelService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find label by id
   */
  @ApiOperation({ operationId: "getLabel" })
  @ApiOkResponse({
    description: "The label with expected id.",
    type: Label,
  })
  @Get(":labelId")
  async get(@Param("labelId") labelId: string) {
    const label = await this.labelService.get(labelId);
    if (!label)
      throw new NotFoundException({
        code: errCodes.LABEL_NOT_FOUND,
        message: `Label ${labelId} not found.`,
        details: [
          {
            field: "labelId",
            message: `Label ${labelId} not found.`,
          },
        ],
      });
    return label;
  }

  /**
   * Update label
   */
  @ApiOperation({ operationId: "updateLabel" })
  @ApiOkResponse({
    description: "The label updated.",
    type: Label,
  })
  @Patch(":labelId")
  async update(
    @Param("labelId") labelId: string,
    @Body() updateDto: UpdateLabelDto,
  ) {
    const label = await this.labelService.update(labelId, updateDto);
    if (!label)
      throw new NotFoundException({
        code: errCodes.LABEL_NOT_FOUND,
        message: `Label ${labelId} not found.`,
        details: [
          {
            field: "labelId",
            message: `Label ${labelId} not found.`,
          },
        ],
      });
    return label;
  }

  /**
   * Delete label
   */
  @ApiOperation({ operationId: "deleteLabel" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":labelId")
  async delete(@Param("labelId") labelId: string) {
    await this.labelService.delete(labelId);
  }
}
