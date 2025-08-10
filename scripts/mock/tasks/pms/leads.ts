import { fakerZH_CN as faker } from "@faker-js/faker";
import { createLeads, CreateLeadsDto } from "@haivivi/pms-sdk-ts-fetch";
import { lodash } from "@repo/ts-utils/lodash";
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookLeads = async (count = 50) => {
  const randomModels: CreateLeadsDto[] = lodash.range(count).map(() => {
    return {
      email: faker.internet.email(),
    };
  });

  await Promise.all(
    randomModels.map((item) => limit(async () => {
      await createLeads({
        body: item,
      });
    })),
  );
};
