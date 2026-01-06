import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createPayment,
  CreatePaymentDto,
  listOrders,
  listSubscriptions,
} from "@haivivi/pal-sdk-ts-fetch";

import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { getUsersWithToken } from "../index";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookPayments = async (count: number = 100) => {
  const users = await getUsersWithToken();
  const subscriptionsResp = await listSubscriptions({
    query: { _limit: 1000 },
  });
  const subscriptions = subscriptionsResp.data;
  const ordersResp = await listOrders({ query: { _limit: 1000 } });
  const orders = ordersResp.data;

  const randomPayments: CreatePaymentDto[] = range(count).map((i) => {
    const payment: CreatePaymentDto = {
      uid: faker.helpers.arrayElement(users).id,
      txn: faker.finance.accountNumber() + i,
      purchaseAt: faker.date.recent(),
      amount: faker.finance.amount({ min: 10, max: 50 }),
      externalId: faker.finance.accountNumber() + i,
    };
    if (Math.random() < 0.5) {
      const subscription = faker.helpers.arrayElement(subscriptions);
      payment.subscriptionId = subscription.id;
      payment.channel = subscription.channel;
    } else {
      const order = faker.helpers.arrayElement(orders);
      payment.orderId = order.id;
      payment.channel = order.channel;
    }
    return payment;
  });

  await Promise.all(
    randomPayments.map((item) =>
      limit(() => safeCreate(() => createPayment({ body: item }))),
    ),
  );
};
