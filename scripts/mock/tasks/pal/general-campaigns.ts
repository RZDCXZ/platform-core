import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createGeneralCampaign,
  CreateGeneralCampaignDto,
  listPlans,
} from "@haivivi/pal-sdk-ts-fetch";
import dayjs from "dayjs";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookGeneralCampaigns = async (count: number = 100) => {
  const { data: plans } = await listPlans({
    query: {
      channels: ["GIFT_CARD"],
      _limit: 1000,
    },
  });

  const randomDtos: CreateGeneralCampaignDto[] = range(count).map((index) => {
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
    randomDtos.map((item) =>
      limit(async () =>
        safeCreate(() =>
          createGeneralCampaign({
            body: item,
          }),
        ),
      ),
    ),
  );
};
