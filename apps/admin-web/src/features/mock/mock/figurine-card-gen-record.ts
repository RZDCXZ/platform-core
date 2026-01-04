import { faker } from "@faker-js/faker";
import { CreateFigurineCardGenRecordDto } from "@haivivi/pal-sdk-ts";
import { times } from "lodash";

import { pal } from "src/services";

export const cookFigurineCardGenRecords = async (count: number = 10) => {
  const figurinesResp = await pal.listFigurine({ _limit: 1000 });
  const figurines = figurinesResp.data.map((d) => d.id);

  await Promise.all(
    times(count).map(async () => {
      const dto: CreateFigurineCardGenRecordDto = {
        figurineId: faker.helpers.arrayElement(figurines),
        quantity: faker.number.int({ min: 1, max: 10 }),
        description: faker.lorem.sentence(),
      };
      await pal.createFigurineCardGenRecord({ body: dto });
    })
  );
};
