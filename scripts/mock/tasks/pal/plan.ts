import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createPlan,
  CreatePlanDto,
  PlanChannel,
  PlanChannelItem,
} from "@haivivi/pal-sdk-ts-fetch";
import { random, range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

const cookChannels = (): PlanChannelItem[] => {
  const channels = [
    "APP_STORE",
    "WECHAT",
    "ALIPAY",
    "TEST",
    "DISCOUNT_ORDER_TICKET",
    "DEVICE_GIFT_CARD",
    "DEVICE_FIRST_BIND",
    "GIFT_CARD",
  ].filter((c) => c !== "DEVICE_FIRST_BIND");

  return faker.helpers.arrayElements(channels, random(1, 3)).map((item) => ({
    channel: item as PlanChannel,
    config: faker.finance.accountNumber(),
  }));
};

export const cookPlans = async (count: number = 100) => {
  const randomModels: CreatePlanDto[] = range(count).map((index) => {
    return {
      name: `套餐${index + 1}`,
      channelItems: cookChannels(),
      type: faker.helpers.arrayElement(["ONE_TIME", "SUBSCRIPTION"]),
      period: faker.helpers.arrayElement(
        Object.values(["MONTH", "QUARTER", "YEAR"]),
      ),
      originalPrice: faker.finance.amount({ min: 10, max: 50 }),
      discountPrice: faker.finance.amount({ min: 10, max: 50 }),
      firsttimePrice: faker.finance.amount({ min: 10, max: 50 }),
      enableFirsttimePrice: faker.helpers.arrayElement([true, false]),
    };
  });

  await Promise.all(
    randomModels.map((item) =>
      limit(() => safeCreate(() => createPlan({ body: item }))),
    ),
  );

  await safeCreate(() =>
    createPlan({
      body: {
        name: `套餐 首绑`,
        channelItems: [
          {
            channel: "DEVICE_FIRST_BIND",
            config: faker.finance.accountNumber(),
          },
        ],
        type: faker.helpers.arrayElement(["ONE_TIME", "SUBSCRIPTION"]),
        period: faker.helpers.arrayElement(
          Object.values(["MONTH", "QUARTER", "YEAR"]),
        ),
        originalPrice: faker.finance.amount({ min: 10, max: 50 }),
        discountPrice: faker.finance.amount({ min: 10, max: 50 }),
        firsttimePrice: faker.finance.amount({ min: 10, max: 50 }),
        enableFirsttimePrice: faker.helpers.arrayElement([true, false]),
      },
    }),
  );
};
