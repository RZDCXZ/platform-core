import { fakerZH_CN as faker } from '@faker-js/faker';
import { CreateFeedbackDto, FeedbackType } from '@haivivi/pal-sdk-ts';
import { range } from 'lodash';

import { pal } from 'src/services';

import { getUsersWithToken } from '..';

export const cookFeedbacks = async () => {
  const users = await getUsersWithToken();

  const feedbacks: { dto: CreateFeedbackDto; userId: string }[] = range(50).map(() => {
    const user = faker.helpers.arrayElement(users);
    const type = faker.helpers.arrayElement(Object.values(FeedbackType));
    let feedbackData;

    if (type === FeedbackType.APP_WISH_LIST) {
      feedbackData = {
        type,
        uid: user.id,
        content: JSON.stringify({
          name: faker.person.firstName(),
          animation: faker.internet.userName(),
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
  });

  await Promise.all(
    feedbacks.map(async ({ dto, userId }) =>
      setTimeout(
        () => {
          pal.createFeedback(
            {
              body: dto,
            },
            {
              headers: {
                'x-service-run-as': userId,
              },
            }
          );
        },
        faker.number.int({ min: 1000, max: 5000 })
      )
    )
  );
};
