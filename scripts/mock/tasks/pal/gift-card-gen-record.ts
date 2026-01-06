import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createGicGenRecord,
  CreateGicGenRecordDto,
  listGeneralCampaign,
} from "@haivivi/pal-sdk-ts-fetch";
import { listDeviceMfrs, listDeviceSellers } from "@haivivi/pms-sdk-ts-fetch";
import dayjs from "dayjs";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookGiftCardGenRecords = async (count: number = 30) => {
  const { data: campaigns } = await listGeneralCampaign({
    query: {
      _limit: 1000,
    },
  });
  const { data: sellers } = await listDeviceSellers({
    query: { _limit: 1000 },
  });
  const { data: mfrs } = await listDeviceMfrs({
    query: { _limit: 1000 },
  });

  const randomDtos: CreateGicGenRecordDto[] = range(count).map((_) => {
    return {
      generalCampaignId: faker.helpers.arrayElement(campaigns).id,
      tags: faker.helpers.arrayElements(["标签1", "标签2", "标签3", "标签4"]),
      quantity: faker.number.int({ min: 1, max: 10 }),
      deviceMfrId: faker.helpers.arrayElement(mfrs).id,
      deviceSellerId: faker.helpers.arrayElement(sellers).id,
      week: dayjs().format("YYYYMM"),
    };
  });

  await Promise.all(
    randomDtos.map((item) =>
      limit(async () => {
        await safeCreate(() =>
          createGicGenRecord({
            body: item,
          }),
        );
      }),
    ),
  );
};
