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

import { CreateOrderDto } from "./dto/create-order.dto";
import { ListOrderQuery } from "./dto/list-order.dto";
import { UpdateOrderDto } from "./dto/update-order.dto";
import { Order } from "./entities/order.entity";
import { OrderService } from "./order.service";

@ApiTags("orders")
@ApiBearerAuth()
@Controller("orders")
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  /**
   * Create Order
   */
  @ApiOperation({ operationId: "createOrder" })
  @ApiCreatedResponse({
    description: "The order has been successfully created.",
    type: Order,
  })
  @Post()
  create(@Body() createDto: CreateOrderDto) {
    return this.orderService.create(createDto);
  }

  /**
   * List Orders
   */
  @ApiOperation({ operationId: "listOrders" })
  @ApiOkResponse({
    description: "A paged array of Order.",
    type: [Order],
  })
  @Get()
  async list(@Query() query: ListOrderQuery, @Res() res: Response) {
    const data = await this.orderService.list(query);

    if (query._count) {
      const count = await this.orderService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find Order by id
   */
  @ApiOperation({ operationId: "getOrder" })
  @ApiOkResponse({
    description: "The Order with expected id.",
    type: Order,
  })
  @Get(":orderId")
  async get(@Param("orderId") orderId: string) {
    const Order = await this.orderService.get(orderId);
    if (!Order)
      throw new NotFoundException({
        code: errCodes.ORDER_NOT_FOUND,
        message: `Order ${orderId} not found.`,
        details: [
          {
            field: "orderId",
            message: `Order ${orderId} not found.`,
          },
        ],
      });
    return Order;
  }

  /**
   * Update Order
   */
  @ApiOperation({ operationId: "updateOrder" })
  @ApiOkResponse({
    description: "The Order updated.",
    type: Order,
  })
  @Patch(":orderId")
  async update(
    @Param("orderId") orderId: string,
    @Body() updateDto: UpdateOrderDto,
  ) {
    const Order = await this.orderService.update(orderId, updateDto);
    if (!Order)
      throw new NotFoundException({
        code: errCodes.ORDER_NOT_FOUND,
        message: `Order ${orderId} not found.`,
        details: [
          {
            field: "orderId",
            message: `Order ${orderId} not found.`,
          },
        ],
      });
    return Order;
  }

  /**
   * Delete Order
   */
  @ApiOperation({ operationId: "deleteOrder" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":orderId")
  async delete(@Param("orderId") orderId: string) {
    await this.orderService.delete(orderId);
  }
}
