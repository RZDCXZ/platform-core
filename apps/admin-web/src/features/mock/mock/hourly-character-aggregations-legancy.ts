import { fakerZH_CN as faker } from "@faker-js/faker";
import { HourlyCharAggType } from "@haivivi/pal-sdk-ts";
import { range } from "lodash";

import { pal } from "src/services";

export const cookHourlyCharAggLegacy = async (count: number = 30) => {
  const characters = await pal.listCharacters({});
  const characterIds = characters.data.map((c) => c.id);
  const randomHourlyCharAgg = range(count).map(() => {
    const endTime = faker.date.recent({ days: 1 });
    const startTime = faker.date.recent({ days: 7, refDate: endTime });
    return {
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      type: HourlyCharAggType.CHARACTER_EVENT,
      characterId: faker.helpers.arrayElement(characterIds),
      onlineDevicesCount: faker.number.int({ min: 1, max: 5 }),
      aiOutputWordsTotal: faker.number.int({ min: 10, max: 1000 }),
      humanInputWordsTotal: faker.number.int({ min: 10, max: 1000 }),
      activatedDevicesCount: faker.number.int({ min: 1, max: 5 }),
    };
  });

  await Promise.all(randomHourlyCharAgg.map(async (item) => pal.createHourlyCharAgg({ body: item })));
};
