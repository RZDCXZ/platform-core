import { fakerZH_CN as faker } from "@faker-js/faker";

import {
  listVirtualDevices,
  setupDeviceAuth,
  unbindDevice,
} from "@haivivi/pal-sdk-ts-fetch";

import { listDevices } from "@haivivi/pms-sdk-ts-fetch";
import { min, range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
import { getUsersWithToken } from "../index";
const limit = pLimit(settings.concurrency);

export const cookDeviceAuth = async (count: number = 100) => {
  const users = await getUsersWithToken(true);

  const virtualDevicesResp = await listVirtualDevices({
    query: { _limit: 1000 },
  });
  const devicesResp = await listDevices({ query: { _limit: 1000 } });
  const minCount = min([
    virtualDevicesResp.data.length,
    devicesResp.data.length,
    count,
  ]);
  const virtualDevices = faker.helpers.arrayElements(
    virtualDevicesResp.data,
    minCount,
  );
  const devices = faker.helpers.arrayElements(devicesResp.data, minCount);
  await Promise.all(
    range(minCount ?? 0).map((number, index) =>
      limit(async () => {
        const vd = virtualDevices[index];
        const device = devices[index];
        const user = users.find((item) => item.id === vd!.uid);
        await safeCreate(() =>
          setupDeviceAuth({
            body: {
              vid: vd!.id,
              eid: device!.eid,
            },
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }),
        );

        if (index % 2 === 0) {
          await safeCreate(() =>
            unbindDevice({
              path: { virtualDeviceId: vd!.id },
            }),
          );
        }
      }),
    ),
  );
};
