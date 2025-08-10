import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Request,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { PalAppCreateFeedbackDto } from "./dto/create-feedback.dto";
import { PalAppFeedbackQuery } from "./dto/list-feedback.dto";
import { PalAppFeedback } from "./entities/feedback.entity";
import { FeedbackService } from "./feedback.service";

@ApiTags("feedbacks")
@ApiBearerAuth()
@Controller("feedbacks")
export class FeedbackController {
  constructor(private feedbackService: FeedbackService) {}

  /**
   * Create feedback
   */
  @ApiOperation({ operationId: "createFeedback" })
  @ApiCreatedResponse({
    description: "The feedback has been successfully created.",
    type: PalAppFeedback,
  })
  @Post()
  create(
    @Request() req: RequestWithPassport,
    @Body() createDto: PalAppCreateFeedbackDto,
  ) {
    return this.feedbackService.create(req.user.subject, createDto);
  }

  /**
   * List feedbacks
   */
  @ApiOperation({ operationId: "listFeedbacks" })
  @ApiOkResponse({
    description: "A paged array of feedbacks.",
    type: [PalAppFeedback],
  })
  @Get()
  async list(
    @Request() req: RequestWithPassport,
    @Query() query: PalAppFeedbackQuery,
    @Res() res: Response,
  ) {
    const { count, list } = await this.feedbackService.list(
      req.user.subject,
      query,
    );
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }
}
