import { fakerZH_CN as faker } from "@faker-js/faker";
import { createProject, CreateProjectDto } from "@haivivi/push-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookPushProjects = async (count: number = 100) => {
  await Promise.all(
    Array.from({ length: count }).map(() => limit(async () => {
      const dto: CreateProjectDto = {
        status: faker.helpers.arrayElement(["ENABLED", "DISABLED"]),
        key: faker.string.uuid(),
        name: faker.company.name(),
        description: faker.lorem.sentence(),
        icon: faker.image.personPortrait(),
        bundleId: faker.string.uuid(),
      };
      await createProject({ body: dto });
    })),
  );
};
