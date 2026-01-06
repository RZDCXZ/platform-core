import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createHourlyAggregation,
  HourlyAggregationType,
  listCharacters,
} from "@haivivi/pal-sdk-ts-fetch";
import { listDeviceSeries } from "@haivivi/pms-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import dayjs from "dayjs";
import { settings } from "../../settings";
import { listProjectGears } from "@haivivi/aiot-sdk-ts-fetch";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookHourlyAgg = async (
  count = 100,
  startTime?: Date,
  endTime?: Date,
) => {
  if (!endTime) {
    endTime = dayjs().subtract(1, "day").endOf("hour").toDate();
  }
  if (!startTime) {
    startTime = dayjs(endTime).subtract(30, "day").startOf("hour").toDate();
  }

  const characters = await listCharacters({});
  const characterIds = characters.data.map((c) => c.id);
  const series = await listDeviceSeries({ query: { _limit: 1000 } });
  const seriesNoList = series.data.map((s) => s.seriesNo);
  const gears = (
    await listProjectGears({
      path: { projectSearchCriteria: `key:${settings.pal.project.key}` },
      query: {
        _limit: 1000,
      },
    })
  ).data;

  // 生成时间段列表
  const generateTimeRanges = () => {
    const start = dayjs(startTime).startOf("hour"); // 确保是小时的起点
    const end = dayjs(endTime);
    const hoursDiff = end.diff(start, "hour");

    return range(hoursDiff).map((i) => {
      const hourStart = start.add(i, "hour");
      const hourEnd = hourStart.endOf("hour");

      return {
        startTime: hourStart.toDate(),
        endTime: hourEnd.toDate(),
      };
    });
  };

  const timeRanges = generateTimeRanges();

  // 生成HOURLY_EVENT类型的数据
  const randomHourlyCharAggByTypeHourlyEvent = timeRanges.map((timeRange) => {
    const onlineDevicesCount = faker.number.int({ min: 100, max: 500 });
    return {
      startTime: timeRange.startTime,
      endTime: timeRange.endTime,
      type: "HOURLY_EVENT" as HourlyAggregationType,
      characterId: faker.helpers.arrayElement(characterIds),
      onlineDevicesCount: onlineDevicesCount,
      onlineDevices: faker.helpers.arrayElements(
        gears.map((g) => g.id),
        faker.number.int({ min: 100, max: onlineDevicesCount }),
      ),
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
  const randomHourlyCharAggByTypeGearActive = timeRanges.map((timeRange) => {
    return {
      startTime: timeRange.startTime,
      endTime: timeRange.endTime,
      type: "GEAR_ACTIVE" as HourlyAggregationType,
      activeDevicesCount: faker.number.int({ min: 1, max: 500 }),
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
    ].map((item) =>
      limit(() => safeCreate(() => createHourlyAggregation({ body: item }))),
    ),
  );
};
