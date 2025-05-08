import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { PlanModule } from "src/plan";
import { UserModule } from "src/user";

import { Order, OrderSchema } from "./entities/order.entity";
import { OrderController } from "./order.controller";
import { OrderService } from "./order.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Order.name,
        schema: OrderSchema,
      },
    ]),
    PlanModule,
    UserModule,
  ],
  controllers: [OrderController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
