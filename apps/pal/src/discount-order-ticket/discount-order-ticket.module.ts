import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { OrderModule } from "src/order";
import { UserModule } from "src/user";

import { DiscountOrderTicketController } from "./discount-order-ticket.controller";
import { DiscountOrderTicketService } from "./discount-order-ticket.service";
import {
  DiscountOrderTicket,
  DiscountOrderTicketSchema,
} from "./entities/discount-order-ticket.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DiscountOrderTicket.name,
        schema: DiscountOrderTicketSchema,
      },
    ]),
    OrderModule,
    UserModule,
  ],
  controllers: [DiscountOrderTicketController],
  providers: [DiscountOrderTicketService],
  exports: [DiscountOrderTicketService],
})
export class DiscountOrderTicketModule {}
