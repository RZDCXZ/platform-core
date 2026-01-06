import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createSubscription,
  CreateSubscriptionDto,
  listPlans,
} from "@haivivi/pal-sdk-ts-fetch";
import dayjs from "dayjs";

import { includes, range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { getUsersWithToken } from "../index";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookSubscriptions = async (count: number = 100) => {
  const users = await getUsersWithToken();
  const plansResp = await listPlans({
    query: { _limit: 1000, type: "SUBSCRIPTION" },
  });
  const plans = plansResp.data;
  const randomSubscriptions: CreateSubscriptionDto[] = range(count).map(() => {
    const plan = faker.helpers.arrayElement(
      plans.filter(
        (p) =>
          !includes(p.channels, "ALIPAY") &&
          !includes(p.channels, "APP_STORE") &&
          !includes(p.channels, "WECHAT") &&
          !includes(p.channels, "DISCOUNT_ORDER_TICKET"),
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
      limit(() => safeCreate(() => createSubscription({ body: item }))),
    ),
  );
};
