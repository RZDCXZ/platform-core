import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createReport,
  CreateReportDto,
  listVirtualDevices,
} from "@haivivi/pal-sdk-ts-fetch";
import dayjs from "dayjs";

import { random, range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { getUsersWithToken } from "../index";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookReports = async (count: number = 100) => {
  const users = await getUsersWithToken();
  const virtualDevicesResp = await listVirtualDevices({
    query: {
      _limit: 1000,
    },
  });
  const virtuals = virtualDevicesResp.data;
  const randomReports: { dto: CreateReportDto; userId: string }[] = [];
  let start = dayjs().subtract(count, "week").startOf("week");
  for (const vd of virtuals.filter((item) => item.gearId)) {
    const user = faker.helpers.arrayElement(users);

    const dailyDuration = range(7).map((i) => ({
      date: dayjs(start).add(i, "day").toDate(),
      minutes: random(100, 300),
    }));
    randomReports.push({
      dto: {
        title: faker.lorem.sentence(),
        subtitle: faker.lorem.sentence(),
        virtualDeviceId: vd.id,
        startAt: start.toDate(),
        endAt: dayjs(start).add(1, "week").toDate(),
        summary: faker.helpers
          .arrayElements(
            ["睡眠", "饮食", "运动", "心情", "其他", "爱好"],
            random(3, 6),
          )
          .map((title) => ({
            title,
            content: faker.lorem.sentence(),
            color: faker.color.rgb(),
            score: faker.number
              .float({ min: 1, max: 10, multipleOf: 0.01 })
              .toFixed(2),
          })),

        dailyDuration,
        chatMinutes: dailyDuration.reduce((a, b) => a + b.minutes, 0),
        wordsCount: random(10, 30),
        weekOnWeekPercent: parseFloat(
          faker.number.float({ min: -5, max: 10, multipleOf: 0.01 }).toFixed(2),
        ),
        emotionStat: faker.helpers
          .arrayElements(["Peace", "Blue", "Sad"], random(2, 3))
          .map((emotion) => ({
            title: emotion,
            content: faker.lorem.sentence(),
            percent: random(20, 50),
            color: faker.color.rgb(),
          })),
        highlightWord: range(random(1, 3)).map(() => ({
          word: faker.word.sample(),
          unicodeIcon: faker.helpers.arrayElement(["⚽️", "💊", "📖"]),
          iconUrl: faker.image.personPortrait(),
          color: faker.color.rgb(),
          percent: random(20, 50),
        })),
        status: faker.helpers.arrayElement([
          "CREATED",
          "GENERATED",
          "SKIPPED",
          "RELEASED",
        ]),
      },
      userId: user.id,
    });

    start = dayjs(start).add(1, "week");
  }

  await Promise.all(
    randomReports.map(({ dto, userId }) =>
      limit(() => safeCreate(() => createReport({ body: dto }))),
    ),
  );
};
