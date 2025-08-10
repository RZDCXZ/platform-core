import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createSubscription,
  CreateSubscriptionDto,
  listPlans,
} from "@haivivi/pal-sdk-ts-fetch";
import dayjs from "@repo/ts-utils/dayjs";

import { lodash } from "@repo/ts-utils/lodash";
import { getUsersWithToken } from "../index";;
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookSubscriptions = async (count = 30) => {
  const users = await getUsersWithToken();
  const plansResp = await listPlans({
    query: { _limit: 1000, type: "SUBSCRIPTION" },
  });
  const plans = plansResp.data;
  const randomSubscriptions: CreateSubscriptionDto[] = lodash
    .range(count)
    .map(() => {
      const plan = faker.helpers.arrayElement(
        plans.filter(
          (p) =>
            !lodash.includes(p.channels, "ALIPAY") &&
            !lodash.includes(p.channels, "APP_STORE") &&
            !lodash.includes(p.channels, "WECHAT") &&
            !lodash.includes(p.channels, "DISCOUNT_ORDER_TICKET"),
        ),
      );
      const orderAt = faker.date.anytime();
      return {
        uid: faker.helpers.arrayElement(users).id,
        planId: plan.id,
        nextRenewAt: dayjs(orderAt).add(1, "month").toDate(),
        channel: faker.helpers.arrayElement(plan.channels),
        description: faker.lorem.lines(1),
      };
    });

  await Promise.all(
    randomSubscriptions.map((item) =>
      limit(() => createSubscription({ body: item })),
    ),
  );
};
