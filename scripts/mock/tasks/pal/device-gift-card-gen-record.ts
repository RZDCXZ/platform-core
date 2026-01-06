import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createDgcGenRecord,
  CreateDgcGenRecordDto,
  listCampaign,
} from "@haivivi/pal-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookDeviceGiftCardGenRecords = async (count: number = 30) => {
  const { data: campaigns } = await listCampaign({
    query: {
      _limit: 1000,
    },
  });

  const randomDtos: CreateDgcGenRecordDto[] = range(count).map((_) => {
    return {
      campaignId: faker.helpers.arrayElement(campaigns).id,
      tags: faker.helpers.arrayElements(["标签1", "标签2", "标签3", "标签4"]),
      quantity: faker.number.int({ min: 1, max: 10 }),
    };
  });

  await Promise.all(
    randomDtos.map((item) =>
      limit(async () => {
        await safeCreate(() =>
          createDgcGenRecord({
            body: item,
          }),
        );
      }),
    ),
  );
};
