import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createPayment,
  CreatePaymentDto,
  listOrders,
  listSubscriptions,
} from "@haivivi/pal-sdk-ts-fetch";

import { lodash } from "@repo/ts-utils/lodash";
import { getUsersWithToken } from "../index";;
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookPayments = async (count = 30) => {
  const users = await getUsersWithToken();
  const subscriptionsResp = await listSubscriptions({
    query: { _limit: 1000 },
  });
  const subscriptions = subscriptionsResp.data;
  const ordersResp = await listOrders({ query: { _limit: 1000 } });
  const orders = ordersResp.data;

  const randomPayments: CreatePaymentDto[] = lodash.range(count).map((i) => {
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
    randomPayments.map((item) => limit(() => createPayment({ body: item }))),
  );
};
