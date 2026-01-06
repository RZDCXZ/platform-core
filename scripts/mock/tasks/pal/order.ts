import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createOrder,
  CreateOrderDto,
  listPlans,
} from "@haivivi/pal-sdk-ts-fetch";

import { includes, range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { getUsersWithToken } from "../index";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookOrders = async (count: number = 100) => {
  const users = await getUsersWithToken();
  const plansResp = await listPlans({ query: { _limit: 1000 } });
  const plans = plansResp.data;
  const randomOrders: CreateOrderDto[] = range(count).map(() => {
    const plan = faker.helpers.arrayElement(
      plans.filter(
        (p) =>
          !includes(p.channels, "ALIPAY") &&
          !includes(p.channels, "APP_STORE") &&
          !includes(p.channels, "WECHAT") &&
          !includes(p.channels, "DISCOUNT_ORDER_TICKET"),
      ),
    );
    return {
      uid: faker.helpers.arrayElement(users).id,
      planId: plan.id,
      channel: faker.helpers.arrayElement(plan.channels),
    };
  });

  await Promise.all(
    randomOrders.map((item) =>
      limit(() => safeCreate(() => createOrder({ body: item }))),
    ),
  );
};
