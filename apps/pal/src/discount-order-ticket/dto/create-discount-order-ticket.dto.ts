import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { DiscountOrderTicketDoc } from "../entities/discount-order-ticket.entity";

export class CreateDiscountOrderTicketDto extends OmitType(
  DiscountOrderTicketDoc,
  ["operations", "status", "plan", "creatorId", "customerScope"] as const,
) {
  @IsNotEmpty()
  @IsMongoId()
  planId: string;
}
