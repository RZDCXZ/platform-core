import { fakerZH_CN as faker } from "@faker-js/faker";
import { CreateOrderDto, PlanChannel } from "@haivivi/pal-sdk-ts";
import { includes, range } from "lodash";

import { pal } from "src/services";

import { getUsersWithToken } from "..";

export const cookOrders = async (count: number = 30) => {
  const users = await getUsersWithToken();
  const plansResp = await pal.listPlans({ _limit: 1000 });
  const plans = plansResp.data;
  const randomOrders: CreateOrderDto[] = range(count).map(() => {
    const plan = faker.helpers.arrayElement(
      plans.filter(
        (p) =>
          !includes(p.channels, PlanChannel.ALIPAY) &&
          !includes(p.channels, PlanChannel.APP_STORE) &&
          !includes(p.channels, PlanChannel.WECHAT) &&
          !includes(p.channels, PlanChannel.DISCOUNT_ORDER_TICKET)
      )
    );
    return {
      uid: faker.helpers.arrayElement(users).id,
      planId: plan.id,
      channel: PlanChannel[faker.helpers.arrayElement(plan.channels)],
    };
  });

  await Promise.all(
    randomOrders.map(async (item) =>
      pal.createOrder({
        body: item,
      })
    )
  );
};
