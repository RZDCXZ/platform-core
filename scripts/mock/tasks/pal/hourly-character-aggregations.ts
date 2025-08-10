import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createHourlyAggregation,
  HourlyAggregationType,
  listCharacters,
} from "@haivivi/pal-sdk-ts-fetch";
import { listDeviceSeries } from "@haivivi/pms-sdk-ts-fetch";
import { lodash } from "@repo/ts-utils/lodash";
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookHourlyCharAgg = async (count: number = 30) => {
  const characters = await listCharacters({});
  const characterIds = characters.data.map((c) => c.id);
  const series = await listDeviceSeries({ query: { _limit: 1000 } });
  const seriesNoList = series.data.map((s) => s.seriesNo);
  // 生成HOURLY_EVENT类型的数据
  const randomHourlyCharAggByTypeHourlyEvent = lodash.range(count).map(() => {
    const endTime = faker.date.recent({ days: 1 });
    const startTime = faker.date.recent({ days: 7, refDate: endTime });
    return {
      startTime: startTime,
      endTime: endTime,
      type: "HOURLY_EVENT" as HourlyAggregationType,
      characterId: faker.helpers.arrayElement(characterIds),
      onlineDevicesCount: faker.number.int({ min: 1, max: 5 }),
      onlineDevices: [],
      aiOutputWordsTotal: faker.number.int({ min: 10, max: 1000 }),
      conversationCount: faker.number.int({ min: 1, max: 10 }),
      humanInputWordsTotal: faker.number.int({ min: 10, max: 1000 }),
      userScope: faker.helpers.arrayElement(
        settings.pal.user.scopes.split(","),
      ),
      series: faker.helpers.arrayElement(seriesNoList),
    };
  });

  // 生成GEAR_ACTIVE类型的数据
  const randomHourlyCharAggByTypeGearActive = lodash.range(count).map(() => {
    const endTime = faker.date.recent({ days: 1 });
    const startTime = faker.date.recent({ days: 7, refDate: endTime });
    return {
      startTime: startTime,
      endTime: endTime,
      type: "GEAR_ACTIVE" as HourlyAggregationType,
      activeDevicesCount: faker.number.int({ min: 1, max: 5 }),
      userScope: faker.helpers.arrayElement(
        settings.pal.user.scopes.split(","),
      ),
      series: faker.helpers.arrayElement(seriesNoList),
    };
  });

  await Promise.all(
    [
      ...randomHourlyCharAggByTypeHourlyEvent,
      ...randomHourlyCharAggByTypeGearActive,
    ].map((item) => limit(() => createHourlyAggregation({ body: item }))),
  );
};
