import { fakerZH_CN as faker } from "@faker-js/faker";
import { createFeedback, CreateFeedbackDto } from "@haivivi/pal-sdk-ts-fetch";

import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { getUsersWithToken } from "../index";
const limit = pLimit(settings.concurrency);

enum FeedbackType {
  APP_WISH_LIST = "APP_WISH_LIST",
  ABUSE_REPORT = "ABUSE_REPORT",
}

export const cookFeedbacks = async (count: number = 100) => {
  const users = await getUsersWithToken();

  const feedbacks: { dto: CreateFeedbackDto; userId: string }[] = range(count).map(
    () => {
      const user = faker.helpers.arrayElement(users);
      const type = faker.helpers.arrayElement(Object.values(FeedbackType));
      let feedbackData;

      if (type === "APP_WISH_LIST") {
        feedbackData = {
          type,
          uid: user.id,
          content: JSON.stringify({
            name: faker.person.firstName(),
            animation: faker.internet.username(),
          }),
        };
      } else {
        feedbackData = {
          uid: user.id,
          type,
          content: faker.lorem.sentence(),
        };
      }

      return {
        dto: feedbackData,
        userId: user.id,
      };
    },
  );

  await Promise.all(
    feedbacks.map(({ dto, userId }) =>
      limit(async () =>
        setTimeout(
          () => {
            createFeedback({
              body: dto,
            });
          },
          faker.number.int({ min: 1000, max: 5000 }),
        ),
      ),
    ),
  );
};
