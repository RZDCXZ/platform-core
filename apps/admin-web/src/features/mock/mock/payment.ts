import { fakerZH_CN as faker } from "@faker-js/faker";
import { CreatePaymentDto } from "@haivivi/pal-sdk-ts";
import { range } from "lodash";

import { pal } from "src/services";

import { getUsersWithToken } from "..";

export const cookPayments = async (count = 30) => {
  const users = await getUsersWithToken();
  const subscriptionsResp = await pal.listSubscriptions({ _limit: 1000 });
  const subscriptions = subscriptionsResp.data;
  const ordersResp = await pal.listOrders({ _limit: 1000 });
  const orders = ordersResp.data;

  const randomPayments: CreatePaymentDto[] = range(count).map((i) => {
    const payment: CreatePaymentDto = {
      uid: faker.helpers.arrayElement(users).id,
      txn: faker.finance.accountNumber() + i,
      purchaseAt: faker.date.recent().toISOString(),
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
    randomPayments.map(async (item) =>
      pal.createPayment({
        body: item,
      })
    )
  );
};
