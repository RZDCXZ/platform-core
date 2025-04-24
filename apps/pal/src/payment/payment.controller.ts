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

import { CreatePaymentDto } from "./dto/create-payment.dto";
import { ListPaymentQuery } from "./dto/list-payment.dto";
import { UpdatePaymentDto } from "./dto/update-payment.dto";
import { Payment } from "./entities/payment.entity";
import { PaymentService } from "./payment.service";

@ApiTags("payments")
@ApiBearerAuth()
@Controller("payments")
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  /**
   * Create Payment
   */
  @ApiOperation({ operationId: "createPayment" })
  @ApiCreatedResponse({
    description: "The payment has been successfully created.",
    type: Payment,
  })
  @Post()
  async create(@Body() createDto: CreatePaymentDto) {
    const payment = await this.paymentService.create(createDto);
    return payment;
  }

  /**
   * List Payments
   */
  @ApiOperation({ operationId: "listPayments" })
  @ApiOkResponse({
    description: "A paged array of payment.",
    type: [Payment],
  })
  @Get()
  async list(@Query() query: ListPaymentQuery, @Res() res: Response) {
    const data = await this.paymentService.list(query);

    if (query._count) {
      const count = await this.paymentService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find Payment by id
   */
  @ApiOperation({ operationId: "getPayment" })
  @ApiOkResponse({
    description: "The payment with expected id.",
    type: Payment,
  })
  @Get(":paymentId")
  async get(@Param("paymentId") paymentId: string) {
    const payment = await this.paymentService.get(paymentId);
    if (!payment)
      throw new NotFoundException({
        code: errCodes.PAYMENT_NOT_FOUND,
        message: `Payment ${paymentId} not found.`,
        details: [
          {
            field: "paymentId",
            message: `Payment ${paymentId} not found.`,
          },
        ],
      });
    return payment;
  }

  /**
   * Update Payment
   */
  @ApiOperation({ operationId: "updatePayment" })
  @ApiOkResponse({
    description: "The payment updated.",
    type: Payment,
  })
  @Patch(":paymentId")
  async update(
    @Param("paymentId") paymentId: string,
    @Body() updateDto: UpdatePaymentDto,
  ) {
    const payment = await this.paymentService.update(paymentId, updateDto);
    if (!payment)
      throw new NotFoundException({
        code: errCodes.PAYMENT_NOT_FOUND,
        message: `Payment ${paymentId} not found.`,
        details: [
          {
            field: "paymentId",
            message: `Payment ${paymentId} not found.`,
          },
        ],
      });
    return payment;
  }

  /**
   * Delete Payment
   */
  @ApiOperation({ operationId: "deletePayment" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":paymentId")
  async delete(@Param("paymentId") paymentId: string) {
    await this.paymentService.delete(paymentId);
  }
}
