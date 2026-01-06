import { fakerZH_CN as faker } from "@faker-js/faker";
import { createFirmware } from "@haivivi/pal-sdk-ts-fetch";
import { times } from "lodash";
import pLimit from "p-limit";
import { CreateFirmwareDto } from "../../../../apps/pal/dist/firmware";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";

const limit = pLimit(settings.concurrency);

export const cookFirmware = async (count: number = 50) => {
  await Promise.all(
    times(count).map((_, idx) =>
      limit(async () => {
        const dto: CreateFirmwareDto = {
          depot: `depot-${faker.helpers.arrayElement([1, 2, 3, 4, 5])}`,
          description: faker.lorem.sentence(),
          version: `V1.0.${idx}`,
          imageUrl: faker.internet.url(),
          dataFileUrl: faker.internet.url(),
          imageMD5: faker.string.hexadecimal({ length: 32 }),
          dataFileMD5: faker.string.hexadecimal({ length: 32 }),
          ext1Url: faker.internet.url(),
          ext1Md5: faker.string.hexadecimal({ length: 32 }),
          ext2Url: faker.internet.url(),
          ext2Md5: faker.string.hexadecimal({ length: 32 }),
          ext3Url: faker.internet.url(),
          ext3Md5: faker.string.hexadecimal({ length: 32 }),
          ext4Url: faker.internet.url(),
          ext4Md5: faker.string.hexadecimal({ length: 32 }),
          ext5Url: faker.internet.url(),
          ext5Md5: faker.string.hexadecimal({ length: 32 }),
          ext6Url: faker.internet.url(),
          ext6Md5: faker.string.hexadecimal({ length: 32 }),
          ext7Url: faker.internet.url(),
          ext7Md5: faker.string.hexadecimal({ length: 32 }),
          ext8Url: faker.internet.url(),
          ext8Md5: faker.string.hexadecimal({ length: 32 }),
          ext9Url: faker.internet.url(),
          ext9Md5: faker.string.hexadecimal({ length: 32 }),
          ext10Url: faker.internet.url(),
          ext10Md5: faker.string.hexadecimal({ length: 32 }),
        };
        await safeCreate(() => createFirmware({ body: dto }));
      }),
    ),
  );
};
