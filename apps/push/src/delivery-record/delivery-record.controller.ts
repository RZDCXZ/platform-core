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
  ValidationPipe,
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

import { errCodes, Public } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";

import { DeliveryRecordService } from "./delivery-record.service";
import { CreateDeliveryRecordDto } from "./dto/create-delivery-record.dto";
import { ListDeliveryRecordQuery } from "./dto/list-delivery-record.dto";
import { PostmarkWebhookDto } from "./dto/postmark-webhook.dto";
import { UpdateDeliveryRecordDto } from "./dto/update-delivery-record.dto";
import { DeliveryRecord } from "./entities/delivery-record.entity";

@ApiTags("delivery-record")
@ApiBearerAuth()
@Controller("delivery-record")
export class DeliveryRecordController {
  constructor(private readonly deliveryRecordService: DeliveryRecordService) {}

  /**
   * Create deliveryRecord
   */
  @ApiOperation({ operationId: "createDeliveryRecord" })
  @ApiCreatedResponse({
    description: "Create deliveryRecord.",
    type: DeliveryRecord,
  })
  @Post()
  async create(@Body() createDto: CreateDeliveryRecordDto) {
    const deliveryRecord = await this.deliveryRecordService.create(createDto);
    return deliveryRecord;
  }

  /**
   * List deliveryRecords
   */
  @ApiOperation({ operationId: "listDeliveryRecord" })
  @ApiOkResponse({
    description: "List deliveryRecords.",
    type: [DeliveryRecord],
  })
  @Get()
  async list(@Query() query: ListDeliveryRecordQuery, @Res() res: Response) {
    const data = await this.deliveryRecordService.list(query);

    if (query._count) {
      const count = await this.deliveryRecordService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Postmark webhook
   */
  @Public()
  @HttpCode(200)
  @Post("@webhook/postmark")
  async webhookPostmark(
    @Body(new ValidationPipe({ skipMissingProperties: true }))
    dto: PostmarkWebhookDto,
  ) {
    // eslint-disable-next-line no-console -- for test
    console.log("postmark webhook:", dto);
    await this.deliveryRecordService.webhookPostmark(dto);
  }

  /**
   * Find deliveryRecord by id
   */
  @ApiOperation({ operationId: "getDeliveryRecord" })
  @ApiOkResponse({
    description: "Get deliveryRecord by id.",
    type: DeliveryRecord,
  })
  @Get(":deliveryRecordId")
  async get(@Param("deliveryRecordId") deliveryRecordId: string) {
    const deliveryRecord =
      await this.deliveryRecordService.get(deliveryRecordId);
    if (!deliveryRecord)
      throw new NotFoundException({
        code: errCodes.DELIVERYRECORD_NOT_FOUND,
        message: `deliveryRecord ${deliveryRecordId} not found.`,
        details: [
          {
            field: "deliveryRecordId",
            message: `deliveryRecord ${deliveryRecordId} not found.`,
          },
        ],
      });
    return deliveryRecord;
  }

  /**
   * Update deliveryRecord
   */
  @ApiOperation({ operationId: "updateDeliveryRecord" })
  @ApiOkResponse({
    description: "Update deliveryRecord.",
    type: DeliveryRecord,
  })
  @Patch(":deliveryRecordId")
  async update(
    @Param("deliveryRecordId") deliveryRecordId: string,
    @Body() updateDto: UpdateDeliveryRecordDto,
  ) {
    const deliveryRecord = await this.deliveryRecordService.update(
      deliveryRecordId,
      updateDto,
    );
    if (!deliveryRecord)
      throw new NotFoundException({
        code: errCodes.DELIVERYRECORD_NOT_FOUND,
        message: `deliveryRecord ${deliveryRecordId} not found.`,
        details: [
          {
            field: "deliveryRecordId",
            message: `deliveryRecord ${deliveryRecordId} not found.`,
          },
        ],
      });
    return deliveryRecord;
  }

  /**
   * Delete deliveryRecord
   */
  @ApiOperation({ operationId: "deleteDeliveryRecord" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":deliveryRecordId")
  async delete(
    @Param("deliveryRecordId") deliveryRecordId: string,
    @Body() deleteDto: BaseDeleteDto,
  ) {
    await this.deliveryRecordService.delete(deliveryRecordId, deleteDto);
  }

  /**
   * restore deliveryRecord
   */
  @ApiOperation({ operationId: "restoreDeliveryRecord" })
  @ApiOkResponse({
    description: "Restore deliveryRecord.",
    type: DeliveryRecord,
  })
  @Post(":deliveryRecordId/@restore")
  async restore(@Param("deliveryRecordId") deliveryRecordId: string) {
    return this.deliveryRecordService.restore(deliveryRecordId);
  }

  /**
   * 撤回投递记录
   */
  @ApiOperation({ operationId: "recallDeliveryRecord" })
  @ApiOkResponse({
    description: "Recall deliveryRecord.",
    type: DeliveryRecord,
  })
  @Post(":deliveryRecordId/@recall")
  async recall(@Param("deliveryRecordId") deliveryRecordId: string) {
    return this.deliveryRecordService.recall(deliveryRecordId);
  }

  /**
   * Retry delivery record
   */
  @ApiOperation({ operationId: "retryDeliveryRecord" })
  @ApiOkResponse({
    description: "Retry delivery record.",
    type: DeliveryRecord,
  })
  @Post(":deliveryRecordId/@retry")
  async retry(@Param("deliveryRecordId") deliveryRecordId: string) {
    return this.deliveryRecordService.retry(deliveryRecordId);
  }
}
