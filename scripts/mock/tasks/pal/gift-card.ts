import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createGiftCard,
  CreateGiftCardDto,
  listGeneralCampaign,
} from "@haivivi/pal-sdk-ts-fetch";
import { listDeviceMfrs, listDeviceSellers } from "@haivivi/pms-sdk-ts-fetch";
import dayjs from "dayjs";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookGiftCards = async (count: number = 100) => {
  const { data: campaigns } = await listGeneralCampaign({
    query: {
      _limit: 1000,
    },
  });
  const { data: sellers } = await listDeviceSellers({
    query: {
      _limit: 1000,
    },
  });

  const { data: mfrs } = await listDeviceMfrs({
    query: {
      _limit: 1000,
    },
  });

  const randomDtos: CreateGiftCardDto[] = range(count).map((_) => {
    return {
      generalCampaignId: faker.helpers.arrayElement(campaigns).id,
      code: faker.helpers.fromRegExp("GIC[3-9A-Y]{12}"),
      tags: faker.helpers.arrayElements(["标签1", "标签2", "标签3", "标签4"]),
      deviceSellerId: faker.helpers.arrayElement(sellers).id,
      deviceMfrId: faker.helpers.arrayElement(mfrs).id,
      isActive: true,
      week: dayjs().format("YYYYMM"),
    };
  });

  await Promise.all(
    randomDtos.map((item) =>
      limit(async () => {
        await safeCreate(() =>
          createGiftCard({
            body: item,
          }),
        );
      }),
    ),
  );
};
