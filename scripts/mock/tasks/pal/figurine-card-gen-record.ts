import { faker } from "@faker-js/faker";
import {
  createFigurineCardGenRecord,
  CreateFigurineCardGenRecordDto,
  listFigurine,
} from "@haivivi/pal-sdk-ts-fetch";
import { times } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookFigurineCardGenRecords = async (count: number = 100) => {
  const figurinesResp = await listFigurine({ query: { _limit: 1000 } });
  const figurines = figurinesResp.data.map((d) => d.id);

  await Promise.all(
    times(count).map(() =>
      limit(async () => {
        const dto: CreateFigurineCardGenRecordDto = {
          figurineId: faker.helpers.arrayElement(figurines),
          quantity: faker.number.int({ min: 1, max: 10 }),
          description: faker.lorem.sentence(),
        };
        await safeCreate(() => createFigurineCardGenRecord({ body: dto }));
      }),
    ),
  );
};
