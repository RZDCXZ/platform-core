import { fakerZH_CN as faker } from "@faker-js/faker";
import { CreateCampaignDto, PlanChannel } from "@haivivi/pal-sdk-ts";
import dayjs from "dayjs";
import { range } from "lodash";

import { pal } from "src/services";

export const cookCampaigns = async (count: number = 30) => {
  const { data: plans } = await pal.listPlans({
    channels: [PlanChannel.DEVICE_GIFT_CARD],
    _limit: 1000,
  });

  const randomDtos: CreateCampaignDto[] = range(count).map((index) => {
    return {
      name: `促销${index + 1}`,
      quantity: faker.number.int({ min: 1, max: 1000 }),
      expireAt: dayjs(faker.date.future()).toISOString(),
      gtmLabels: faker.helpers.arrayElements(["促销", "电商", "优惠券", "兑换码"]),
      planId: faker.helpers.arrayElement(plans).id,
    };
  });

  await Promise.all(
    randomDtos.map(async (item) =>
      pal.createCampaign({
        body: item,
      })
    )
  );
};
