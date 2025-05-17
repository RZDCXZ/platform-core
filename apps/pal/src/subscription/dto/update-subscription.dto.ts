import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateSubscriptionDto } from "./create-subscription.dto";
import { Subscription } from "../entities/subscription.entity";

export class UpdateSubscriptionDto extends IntersectionType(
  PartialType(CreateSubscriptionDto),
  PartialType(PickType(Subscription, ["status"] as const)),
) {}
