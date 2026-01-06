import { fakerZH_CN as faker } from "@faker-js/faker";
import { createLeads, CreateLeadsDto } from "@haivivi/pms-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookLeads = async (count: number = 100) => {
  const randomModels: CreateLeadsDto[] = range(count).map(() => {
    return {
      email: faker.internet.email(),
    };
  });

  await Promise.all(
    randomModels.map((item) =>
      limit(async () => {
        await safeCreate(() =>
          createLeads({
            body: item,
          }),
        );
      }),
    ),
  );
};
