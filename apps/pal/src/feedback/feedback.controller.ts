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

import { CreateFeedbackDto } from "@repo/shared-module/feedback/dto/create-feedback.dto";
import { ListFeedbackQuery } from "@repo/shared-module/feedback/dto/list-feedback.dto";
import { UpdateFeedbackDto } from "@repo/shared-module/feedback/dto/update-feedback.dto";
import { Feedback } from "./entities/feedback.entity";
import { FeedbackService } from "./feedback.service";

@ApiTags("feedbacks")
@ApiBearerAuth()
@Controller("feedbacks")
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  /**
   * Create feedback
   */
  @ApiOperation({ operationId: "createFeedback" })
  @ApiCreatedResponse({
    description: "The feedback has been successfully created.",
    type: Feedback,
  })
  @Post()
  create(@Body() createDto: CreateFeedbackDto) {
    return this.feedbackService.create(createDto);
  }

  /**
   * List feedbacks
   */
  @ApiOperation({ operationId: "listFeedback" })
  @ApiOkResponse({
    description: "A paged array of feedback.",
    type: [Feedback],
  })
  @Get()
  async list(@Query() query: ListFeedbackQuery, @Res() res: Response) {
    const data = await this.feedbackService.list(query);

    if (query._count) {
      const count = await this.feedbackService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find feedback by id
   */
  @ApiOperation({ operationId: "getFeedback" })
  @ApiOkResponse({
    description: "The feedback with expected id.",
    type: Feedback,
  })
  @Get(":feedbackId")
  async get(@Param("feedbackId") feedbackId: string) {
    const feedback = await this.feedbackService.get(feedbackId);
    if (!feedback)
      throw new NotFoundException({
        code: errCodes.ACHIEVEMENT_TYPE_NOT_FOUND,
        message: `Feedback ${feedbackId} not found.`,
        details: [
          {
            field: "feedbackId",
            message: `Feedback ${feedbackId} not found.`,
          },
        ],
      });
    return feedback;
  }

  /**
   * Update feedback
   */
  @ApiOperation({ operationId: "updateFeedback" })
  @ApiOkResponse({
    description: "The feedback updated.",
    type: Feedback,
  })
  @Patch(":feedbackId")
  async update(
    @Param("feedbackId") feedbackId: string,
    @Body() updateDto: UpdateFeedbackDto,
  ) {
    const feedback = await this.feedbackService.update(feedbackId, updateDto);
    if (!feedback)
      throw new NotFoundException({
        code: errCodes.ACHIEVEMENT_TYPE_NOT_FOUND,
        message: `Feedback ${feedbackId} not found.`,
        details: [
          {
            field: "feedbackId",
            message: `Feedback ${feedbackId} not found.`,
          },
        ],
      });
    return feedback;
  }

  /**
   * Delete feedback
   */
  @ApiOperation({ operationId: "deleteFeedback" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":feedbackId")
  async delete(@Param("feedbackId") feedbackId: string) {
    await this.feedbackService.delete(feedbackId);
  }
}
