import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";

import { OrderStatus } from "../entities/order.entity";

import { CreateOrderDto } from "./create-order.dto";

export class UpdateOrderDto extends PartialType(CreateOrderDto) {
  /**
   * 订单状态
   */
  @IsOptional()
  @IsEnum(OrderStatus)
  @ApiProperty({ enum: OrderStatus })
  status?: OrderStatus;
}
