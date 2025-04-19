import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { Subscription } from "../entities/subscription.entity";

import { CreateSubscriptionDto } from "./create-subscription.dto";

export class UpdateSubscriptionDto extends IntersectionType(
  PartialType(CreateSubscriptionDto),
  PartialType(PickType(Subscription, ["status"] as const)),
) {}
