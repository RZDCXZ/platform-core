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
  Request,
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

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { errCodes } from "src/common";
import { EXTERNAL_DISCOUNT_ORDER_TICKET } from "src/config/constants";
import { OrderService } from "src/order";
import { PlanChannel } from "src/plan";
import { UserService } from "src/user";

import { DiscountOrderTicketService } from "./discount-order-ticket.service";
import { CreateDiscountOrderTicketDto } from "./dto/create-discount-order-ticket.dto";
import { ListDiscountOrderTicketQuery } from "./dto/list-discount-order-ticket.dto";
import { DOTOperationDto } from "./dto/operate-discount-order-ticket.dto";
import { UpdateDiscountOrderTicketDto } from "./dto/update-discount-order-ticket.dto";
import {
  DiscountOrderTicket,
  DOTStatus,
} from "./entities/discount-order-ticket.entity";

@ApiTags("discount-order-tickets")
@ApiBearerAuth()
@Controller("discount-order-tickets")
export class DiscountOrderTicketController {
  constructor(
    private readonly dotService: DiscountOrderTicketService,
    private readonly orderService: OrderService,
    private readonly userService: UserService,
  ) {}

  /**
   * Create discount order ticket
   */
  @ApiOperation({ operationId: "createDiscountOrderTicket" })
  @ApiCreatedResponse({
    description: "The discount order ticket has been successfully created.",
    type: DiscountOrderTicket,
  })
  @Post()
  create(
    @Request() req: RequestWithPassport,
    @Body() createDto: CreateDiscountOrderTicketDto,
  ) {
    const creatorId = req.user.subject;

    return this.dotService.create(createDto, creatorId);
  }

  /**
   * List discount order tickets
   */
  @ApiOperation({ operationId: "listDiscountOrderTickets" })
  @ApiOkResponse({
    description: "A paged array of discount order tickets.",
    type: [DiscountOrderTicket],
  })
  @Get()
  async list(
    @Query() query: ListDiscountOrderTicketQuery,
    @Res() res: Response,
  ) {
    const data = await this.dotService.list(query);

    if (query._count) {
      const count = await this.dotService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find discount order ticket by id
   */
  @ApiOperation({ operationId: "getDiscountOrderTicket" })
  @ApiOkResponse({
    description: "The discount order ticket with expected id.",
    type: DiscountOrderTicket,
  })
  @Get(":discountOrderTicketId")
  async get(@Param("discountOrderTicketId") discountOrderTicketId: string) {
    const discountOrderTicket = await this.dotService.get(
      discountOrderTicketId,
    );
    if (!discountOrderTicket)
      throw new NotFoundException({
        code: errCodes.DISCOUNT_ORDER_TICKET_NOT_FOUND,
        message: `Discount order ticket ${discountOrderTicketId} not found.`,
        details: [
          {
            field: "discountOrderTicketId",
            message: `Discount order ticket ${discountOrderTicketId} not found.`,
          },
        ],
      });
    return discountOrderTicket;
  }

  /**
   * Update discount order ticket
   */
  @ApiOperation({ operationId: "updateDiscountOrderTicket" })
  @ApiOkResponse({
    description: "The discount order ticket updated.",
    type: DiscountOrderTicket,
  })
  @Patch(":discountOrderTicketId")
  async update(
    @Param("discountOrderTicketId") discountOrderTicketId: string,
    @Body() updateDto: UpdateDiscountOrderTicketDto,
  ) {
    const discountOrderTicket = await this.dotService.update(
      discountOrderTicketId,
      updateDto,
    );
    if (!discountOrderTicket)
      throw new NotFoundException({
        code: errCodes.DISCOUNT_ORDER_TICKET_NOT_FOUND,
        message: `Discount order ticket ${discountOrderTicketId} not found.`,
        details: [
          {
            field: "discountOrderTicketId",
            message: `Discount order ticket ${discountOrderTicketId} not found.`,
          },
        ],
      });
    return discountOrderTicket;
  }

  /**
   * Delete discount order ticket
   */
  @ApiOperation({ operationId: "deleteDiscountOrderTicket" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":discountOrderTicketId")
  async delete(@Param("discountOrderTicketId") discountOrderTicketId: string) {
    await this.dotService.delete(discountOrderTicketId);
  }

  /**
   * approve discount order ticket
   */
  @ApiOperation({ operationId: "approveDiscountOrderTicket" })
  @ApiOkResponse({
    description: "The discount order ticket approved.",
    type: DiscountOrderTicket,
  })
  @Post(":discountOrderTicketId/@approve")
  @HttpCode(HttpStatus.OK)
  async approveDiscountOrderTicket(
    @Request() req: RequestWithPassport,
    @Param("discountOrderTicketId") discountOrderTicketId: string,
    @Body() operationDto: DOTOperationDto,
  ) {
    const operatorId = req.user.subject;

    const discountOrderTicket = await this.dotService.get(
      discountOrderTicketId,
    );

    if (!discountOrderTicket) {
      throw new NotFoundException({
        code: errCodes.DISCOUNT_ORDER_TICKET_NOT_FOUND,
        message: `Discount order ticket ${discountOrderTicketId} not found.`,
        details: [
          {
            field: "discountOrderTicketId",
            message: `Discount order ticket ${discountOrderTicketId} not found.`,
          },
        ],
      });
    }

    if (discountOrderTicket.status !== DOTStatus.PENDING) {
      throw new BadRequestException({
        code: errCodes.DOT_STATUS_NOT_PENDING,
        message: `Discount order ticket ${discountOrderTicketId} is already approved or rejected`,
        details: [
          {
            field: "discountOrderTicketId",
            message: `Discount order ticket ${discountOrderTicketId} is already approved or rejected`,
          },
        ],
      });
    }

    const approved = await this.dotService.approve(
      discountOrderTicketId,
      operatorId,
      operationDto,
    );

    const operator = await this.userService.get(operatorId);
    const creator = await this.userService.get(discountOrderTicket.creatorId);

    //新建一个订单 , channel 为 DiscountOrderTicket
    await this.orderService.create({
      externalId: `${EXTERNAL_DISCOUNT_ORDER_TICKET}/${discountOrderTicket.id}`,
      planId: discountOrderTicket.plan.id,
      channel: PlanChannel.DISCOUNT_ORDER_TICKET,
      uid: discountOrderTicket.customerId,
      description: `由 ${operator?.username || operatorId} 通过 ${
        creator?.username || discountOrderTicket.creatorId
      } 申请的赠送订单申请 ${discountOrderTicket.id}`,
    });

    return approved;
  }

  /**
   * reject discount order ticket
   */
  @ApiOperation({ operationId: "rejectDiscountOrderTicket" })
  @ApiOkResponse({
    description: "The discount order ticket rejected.",
    type: DiscountOrderTicket,
  })
  @Post(":discountOrderTicketId/@reject")
  @HttpCode(HttpStatus.OK)
  async rejectDiscountOrderTicket(
    @Request() req: RequestWithPassport,
    @Param("discountOrderTicketId") discountOrderTicketId: string,
    @Body() operationDto: DOTOperationDto,
  ) {
    const operatorId = req.user.subject;

    const discountOrderTicket = await this.dotService.get(
      discountOrderTicketId,
    );

    if (!discountOrderTicket) {
      throw new NotFoundException({
        code: errCodes.DISCOUNT_ORDER_TICKET_NOT_FOUND,
        message: `Discount order ticket ${discountOrderTicketId} not found.`,
        details: [
          {
            field: "discountOrderTicketId",
            message: `Discount order ticket ${discountOrderTicketId} not found.`,
          },
        ],
      });
    }

    if (discountOrderTicket.status !== DOTStatus.PENDING) {
      throw new BadRequestException({
        code: errCodes.DOT_STATUS_NOT_PENDING,
        message: `Discount order ticket ${discountOrderTicketId} is already approved or rejected`,
        details: [
          {
            field: "discountOrderTicketId",
            message: `Discount order ticket ${discountOrderTicketId} is already approved or rejected`,
          },
        ],
      });
    }

    return await this.dotService.reject(
      discountOrderTicketId,
      operatorId,
      operationDto,
    );
  }

  /**
   * reopen discount order ticket
   */
  @ApiOperation({ operationId: "reopenDiscountOrderTicket" })
  @ApiOkResponse({
    description: "The discount order ticket reopened.",
    type: DiscountOrderTicket,
  })
  @Post(":discountOrderTicketId/@reopen")
  @HttpCode(HttpStatus.OK)
  async reopenDiscountOrderTicket(
    @Request() req: RequestWithPassport,
    @Param("discountOrderTicketId") discountOrderTicketId: string,
    @Body() operationDto: DOTOperationDto,
  ) {
    const operatorId = req.user.subject;

    const discountOrderTicket = await this.dotService.get(
      discountOrderTicketId,
    );

    if (!discountOrderTicket) {
      throw new NotFoundException({
        code: errCodes.DISCOUNT_ORDER_TICKET_NOT_FOUND,
        message: `Discount order ticket ${discountOrderTicketId} not found.`,
        details: [
          {
            field: "discountOrderTicketId",
            message: `Discount order ticket ${discountOrderTicketId} not found.`,
          },
        ],
      });
    }

    if (discountOrderTicket.status !== DOTStatus.REJECTED) {
      throw new BadRequestException({
        code: errCodes.DOT_STATUS_NOT_REJECTED,
        message: `Discount order ticket ${discountOrderTicketId} is not rejected`,
        details: [
          {
            field: "discountOrderTicketId",
            message: `Discount order ticket ${discountOrderTicketId} is not rejected`,
          },
        ],
      });
    }

    return await this.dotService.reopen(
      discountOrderTicketId,
      operatorId,
      operationDto,
    );
  }
}
