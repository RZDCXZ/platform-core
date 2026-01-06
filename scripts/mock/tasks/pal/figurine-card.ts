import { faker } from "@faker-js/faker";
import {
  createFigurineCard,
  CreateFigurineCardDto,
  listFigurine,
} from "@haivivi/pal-sdk-ts-fetch";
import { times } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookFigurineCards = async (count: number = 100) => {
  const figurinesResp = await listFigurine({ query: { _limit: 1000 } });
  const figurines = figurinesResp.data.map((d) => d.id);

  await Promise.all(
    times(count).map(() =>
      limit(async () => {
        const dto: CreateFigurineCardDto = {
          figurineId: faker.helpers.arrayElement(figurines),
          code: "FIG" + faker.string.alpha(6).toUpperCase(),
        };
        await safeCreate(() => createFigurineCard({ body: dto }));
      }),
    ),
  );
};
