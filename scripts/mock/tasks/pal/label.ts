import { fakerZH_CN as faker } from "@faker-js/faker";
import { createLabel, CreateLabelDto } from "@haivivi/pal-sdk-ts-fetch";
import { times } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";

const limit = pLimit(settings.concurrency);

export const cookLabels = async (count: number = 30) => {
  await Promise.all(
    times(count).map(() =>
      limit(async () => {
        const dto: CreateLabelDto = {
          name: `${faker.word.adjective()}${faker.word.noun()}`,
          color: faker.color.rgb({ format: "hex" }),
          description: faker.lorem.sentence(),
        };

        await createLabel({ body: dto });
      }),
    ),
  );
};
