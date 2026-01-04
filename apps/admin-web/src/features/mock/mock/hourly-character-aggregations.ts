import { fakerZH_CN as faker } from "@faker-js/faker";
import { HourlyAggregationType } from "@haivivi/pal-sdk-ts";
import { range } from "lodash";

import { PAL_USER_SCOPES } from "src/config";
import { pal, pms } from "src/services";

export const cookHourlyCharAgg = async (count: number = 30) => {
  const characters = await pal.listCharacters({});
  const characterIds = characters.data.map((c) => c.id);
  const series = await pms.listDeviceSeries({ _limit: 1000 });
  const seriesNoList = series.data.map((s) => s.seriesNo);
  // 生成HOURLY_EVENT类型的数据
  const randomHourlyCharAggByTypeHourlyEvent = range(count).map(() => {
    const endTime = faker.date.recent({ days: 1 });
    const startTime = faker.date.recent({ days: 7, refDate: endTime });
    return {
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      type: HourlyAggregationType.HOURLY_EVENT,
      characterId: faker.helpers.arrayElement(characterIds),
      onlineDevicesCount: faker.number.int({ min: 1, max: 5 }),
      onlineDevices: [],
      aiOutputWordsTotal: faker.number.int({ min: 10, max: 1000 }),
      conversationCount: faker.number.int({ min: 1, max: 10 }),
      humanInputWordsTotal: faker.number.int({ min: 10, max: 1000 }),
      userScope: faker.helpers.arrayElement(PAL_USER_SCOPES.split(",")),
      series: faker.helpers.arrayElement(seriesNoList),
    };
  });

  // 生成GEAR_ACTIVE类型的数据
  const randomHourlyCharAggByTypeGearActive = range(count).map(() => {
    const endTime = faker.date.recent({ days: 1 });
    const startTime = faker.date.recent({ days: 7, refDate: endTime });
    return {
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      type: HourlyAggregationType.GEAR_ACTIVE,
      activeDevicesCount: faker.number.int({ min: 1, max: 5 }),
      userScope: faker.helpers.arrayElement(PAL_USER_SCOPES.split(",")),
      series: faker.helpers.arrayElement(seriesNoList),
    };
  });

  await Promise.all([
    ...randomHourlyCharAggByTypeHourlyEvent.map(async (item) => pal.createHourlyAggregation({ body: item })),
    ...randomHourlyCharAggByTypeGearActive.map(async (item) => pal.createHourlyAggregation({ body: item })),
  ]);
};
