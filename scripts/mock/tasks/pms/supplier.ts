import { fakerZH_CN as faker } from "@faker-js/faker";
import { createSupplier, CreateSupplierDto } from "@haivivi/pms-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookSuppliers = async (count: number = 100) => {
  const randomModels: CreateSupplierDto[] = range(count).map(() => {
    return {
      name: faker.company.name() + faker.string.alpha(2),
    };
  });

  await Promise.all(
    randomModels.map((item) =>
      limit(async () =>
        safeCreate(() =>
          createSupplier({
            body: item,
          }),
        ),
      ),
    ),
  );
};
