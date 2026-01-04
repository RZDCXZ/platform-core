import { faker } from "@faker-js/faker";
import { CreateFigurineCardDto } from "@haivivi/pal-sdk-ts";
import { times } from "lodash";

import { pal } from "src/services";

export const cookFigurineCards = async (count: number = 10) => {
  const figurinesResp = await pal.listFigurine({ _limit: 1000 });
  const figurines = figurinesResp.data.map((d) => d.id);

  await Promise.all(
    times(count).map(async () => {
      const dto: CreateFigurineCardDto = {
        figurineId: faker.helpers.arrayElement(figurines),
        code: "FIG" + faker.string.alpha(6).toUpperCase(),
      };
      await pal.createFigurineCard({ body: dto });
    })
  );
};
