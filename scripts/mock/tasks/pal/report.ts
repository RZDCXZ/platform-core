import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createReport,
  CreateReportDto,
  listVirtualDevices,
} from "@haivivi/pal-sdk-ts-fetch";
import dayjs from "@repo/ts-utils/dayjs";

import { lodash } from "@repo/ts-utils/lodash";
import { getUsersWithToken } from "../index";;
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookReports = async (count: number = 10) => {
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

    const dailyDuration = lodash.range(7).map((i) => ({
      date: dayjs(start).add(i, "day").toDate(),
      minutes: lodash.random(100, 300),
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
            lodash.random(3, 6),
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
        wordsCount: lodash.random(10, 30),
        weekOnWeekPercent: parseFloat(
          faker.number.float({ min: -5, max: 10, multipleOf: 0.01 }).toFixed(2),
        ),
        emotionStat: faker.helpers
          .arrayElements(["Peace", "Blue", "Sad"], lodash.random(2, 3))
          .map((emotion) => ({
            title: emotion,
            content: faker.lorem.sentence(),
            percent: lodash.random(20, 50),
            color: faker.color.rgb(),
          })),
        highlightWord: lodash.range(lodash.random(1, 3)).map(() => ({
          word: faker.word.sample(),
          unicodeIcon: faker.helpers.arrayElement(["⚽️", "💊", "📖"]),
          iconUrl: faker.image.avatar(),
          color: faker.color.rgb(),
          percent: lodash.random(20, 50),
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
      limit(() => createReport({
        body: dto,
      })),
    ),
  );
};
