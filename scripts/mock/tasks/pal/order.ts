import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createOrder,
  CreateOrderDto,
  listPlans,
} from "@haivivi/pal-sdk-ts-fetch";

import { lodash } from "@repo/ts-utils/lodash";
import { getUsersWithToken } from "../index";;
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookOrders = async (count: number = 30) => {
  const users = await getUsersWithToken();
  const plansResp = await listPlans({ query: { _limit: 1000 } });
  const plans = plansResp.data;
  const randomOrders: CreateOrderDto[] = lodash.range(count).map(() => {
    const plan = faker.helpers.arrayElement(
      plans.filter(
        (p) =>
          !lodash.includes(p.channels, "ALIPAY") &&
          !lodash.includes(p.channels, "APP_STORE") &&
          !lodash.includes(p.channels, "WECHAT") &&
          !lodash.includes(p.channels, "DISCOUNT_ORDER_TICKET"),
      ),
    );
    return {
      uid: faker.helpers.arrayElement(users).id,
      planId: plan.id,
      channel: faker.helpers.arrayElement(plan.channels),
    };
  });

  await Promise.all(
    randomOrders.map((item) => limit(() => createOrder({ body: item }))),
  );
};
