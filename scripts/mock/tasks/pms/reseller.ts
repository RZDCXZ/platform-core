import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createReseller,
  CreateResellerDto,
  listDevices,
  outboundDevice,
} from "@haivivi/pms-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookResellers = async (count: number = 100) => {
  const devicesResp = await listDevices({ query: { _limit: 1000 } });

  const randomModels: CreateResellerDto[] = range(count).map(() => {
    return {
      name: faker.company.name() + faker.string.alpha(2),
      bu: settings.pal.bu,
      description: faker.lorem.lines(1),
    };
  });

  await Promise.all(
    randomModels.map((item) =>
      limit(async () => {
        const reseller = await safeCreate(() =>
          createReseller({
            body: item,
          }),
        );
        if (!reseller) return;
        const device = faker.helpers.arrayElement(devicesResp.data);
        await outboundDevice({
          path: { deviceIdOrSN: device.id },
          body: {
            outboundType: faker.helpers.arrayElement(["RETAIL", "WHOLESALE"]),
            resellerId: reseller.data.id,
          },
        });
      }),
    ),
  );
};
