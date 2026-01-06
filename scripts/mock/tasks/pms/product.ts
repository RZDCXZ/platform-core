import { fakerZH_CN as faker } from "@faker-js/faker";
import { createProduct, CreateProductDto } from "@haivivi/pms-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

const generateRandomString = (length: number): string => {
  const characters =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomString = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    randomString += characters.charAt(randomIndex);
  }

  return randomString;
};

export const cookProducts = async (count: number = 100) => {
  const randomProducts: CreateProductDto[] = range(count).map(() => {
    return {
      name: faker.commerce.productName(),
      picture: faker.image.personPortrait(),
      spu: faker.helpers.arrayElement(
        Array.from({ length: 20 }, () => generateRandomString(20)),
      ),
      sku: faker.helpers.arrayElement(
        Array.from({ length: 19 }, () => generateRandomString(19)),
      ),
      code: "CHI-SMA-001-" + faker.string.alpha(3),
      model: faker.helpers.arrayElement(
        Array.from({ length: 10 }, () => generateRandomString(10)),
      ),
      barcode: faker.helpers.arrayElement(
        Array.from({ length: 22 }, () => generateRandomString(22)),
      ),
    };
  });

  await Promise.all(
    randomProducts.map((item) =>
      limit(async () =>
        safeCreate(() =>
          createProduct({
            body: item,
          }),
        ),
      ),
    ),
  );
};
