import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createDeviceGiftCard,
  CreateDeviceGiftCardDto,
  listCampaign,
} from "@haivivi/pal-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookDeviceGiftCards = async (count: number = 100) => {
  const { data: campaigns } = await listCampaign({
    query: {
      _limit: 1000,
    },
  });

  const randomDtos: CreateDeviceGiftCardDto[] = range(count).map((_) => {
    return {
      campaignId: faker.helpers.arrayElement(campaigns).id,
      code: faker.helpers.fromRegExp("DGC[3-9A-Y]{12}"),
      tags: faker.helpers.arrayElements(["标签1", "标签2", "标签3", "标签4"]),
    };
  });

  await Promise.all(
    randomDtos.map((item) =>
      limit(async () => {
        await safeCreate(() =>
          createDeviceGiftCard({
            body: item,
          }),
        );
      }),
    ),
  );
};
