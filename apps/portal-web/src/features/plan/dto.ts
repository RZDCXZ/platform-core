import { Plan as BasePlan } from "@haivivi/pal-sdk-ts-fetch";

import { Plan } from "./type";

export const toPlan = (plan: BasePlan): Plan => {
  return {
    channels: plan.channels,
    type: plan.type,
    period: plan.period,
    name: plan.name,
    channelItems: plan.channelItems,
    originalPrice: plan.originalPrice,
    discountPrice: plan.discountPrice,
    firsttimePrice: plan.firsttimePrice,
    enableFirsttimePrice: plan.enableFirsttimePrice,
    id: plan.id,
    createAt: plan.createAt,
    updateAt: plan.updateAt,
    createBy: plan.createBy,
    updateBy: plan.updateBy,
  };
};
