import { PartialType, PickType } from "@nestjs/swagger";

import { CreateDiscountOrderTicketDto } from "./create-discount-order-ticket.dto";

export class UpdateDiscountOrderTicketDto extends PartialType(
  PickType(CreateDiscountOrderTicketDto, ["planId", "note", "images"] as const),
) {}
