import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createCampaign,
  CreateCampaignDto,
  listPlans,
} from "@haivivi/pal-sdk-ts-fetch";
import dayjs from "@repo/ts-utils/dayjs";
import { lodash } from "@repo/ts-utils/lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
const limit = pLimit(settings.concurrency);

export const cookCampaigns = async (count: number = 30) => {
  const { data: plans } = await listPlans({
    query: {
      channels: ["DEVICE_GIFT_CARD"],
      _limit: 1000,
    },
  });

  const randomDtos: CreateCampaignDto[] = lodash.range(count).map((index) => {
    return {
      name: `促销${index + 1}`,
      quantity: faker.number.int({ min: 1, max: 1000 }),
      expireAt: dayjs(faker.date.future()).toDate(),
      gtmLabels: faker.helpers.arrayElements([
        "促销",
        "电商",
        "优惠券",
        "兑换码",
      ]),
      planId: faker.helpers.arrayElement(plans).id,
    };
  });

  await Promise.all(
    randomDtos.map((item) => limit(async () =>
      createCampaign({
        body: item,
      }),
    )),
  );
};
