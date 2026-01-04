import { fakerZH_CN as faker } from "@faker-js/faker";
import { CreateSubscriptionDto, PlanChannel, PlanType } from "@haivivi/pal-sdk-ts";
import dayjs from "dayjs";
import { includes, range } from "lodash";

import { pal } from "src/services";

import { getUsersWithToken } from "..";

export const cookSubscriptions = async (count = 30) => {
  const users = await getUsersWithToken();
  const plansResp = await pal.listPlans({ _limit: 1000, type: PlanType.SUBSCRIPTION });
  const plans = plansResp.data;
  const randomSubscriptions: CreateSubscriptionDto[] = range(count).map(() => {
    const plan = faker.helpers.arrayElement(
      plans.filter(
        (p) =>
          !includes(p.channels, PlanChannel.ALIPAY) &&
          !includes(p.channels, PlanChannel.APP_STORE) &&
          !includes(p.channels, PlanChannel.WECHAT) &&
          !includes(p.channels, PlanChannel.DISCOUNT_ORDER_TICKET)
      )
    );
    const orderAt = faker.date.anytime().toISOString();
    return {
      uid: faker.helpers.arrayElement(users).id,
      planId: plan.id,
      nextRenewAt: dayjs(orderAt).add(1, "month").toISOString(),
      channel: PlanChannel[faker.helpers.arrayElement(plan.channels)],
      description: faker.lorem.lines(1),
    };
  });

  await Promise.all(
    randomSubscriptions.map(async (item) =>
      pal.createSubscription({
        body: item,
      })
    )
  );
};
