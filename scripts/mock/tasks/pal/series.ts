import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createSeries,
  CreateSeriesDto,
  Firmware,
  listFirmwares,
} from "@haivivi/pal-sdk-ts-fetch";
import { listDevices } from "@haivivi/pms-sdk-ts-fetch";
import { times, uniq } from "lodash";
import pLimit from "p-limit";
import { SerialNumber } from "../../../../apps/pal/src/device-log/utilities/sn";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";

const limit = pLimit(settings.concurrency);

export const cookSeries = async (count: number = 50) => {
  const devicesRes = await listDevices({ query: { _limit: 1000 } });
  const snList = uniq(devicesRes.data.map((d) => d.sn));
  const firmwareRes = await listFirmwares({ query: { _limit: 1000 } });
  const firmweareMap: Map<string, Firmware[]> = firmwareRes.data.reduce(
    (acc, cur) => {
      if (acc.has(cur.depot)) {
        acc.get(cur.depot)!.push(cur);
      } else {
        acc.set(cur.depot, [cur]);
      }
      return acc;
    },
    new Map<string, Firmware[]>(),
  );

  await Promise.all(
    times(count).map((_, idx) =>
      limit(async () => {
        const depot = faker.helpers.arrayElement(
          Array.from(firmweareMap.keys()),
        );
        const firmwareMin = faker.helpers.arrayElement(
          firmweareMap.get(depot)!,
        ).id;
        const firmwareEdge = faker.helpers.arrayElement(
          firmweareMap.get(depot)!,
        ).id;
        const dto: CreateSeriesDto = {
          seriesCode: SerialNumber.decodeSn(snList[idx]!).model,
          depot,
          firmwareMin,
          firmwareEdge,
        };
        await safeCreate(() => createSeries({ body: dto }));
      }),
    ),
  );
};
