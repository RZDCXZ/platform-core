import { fakerZH_CN as faker } from '@faker-js/faker';
import { CreateAchievementProgressDto, ProgressStatus } from '@haivivi/pal-sdk-ts';
import _, { includes } from 'lodash';

import { pal } from 'src/services';

import { getUsersWithToken } from '..';

export const cookAchievementProgress = async () => {
  const virtualDevicesResp = await pal.listVirtualDevices({
    _limit: 1000,
  });
  const virtualDevices = virtualDevicesResp.data;

  const achievementsResp = await pal.listAchievements({
    _limit: 1000,
  });
  const achievements = achievementsResp.data;

  const users = await getUsersWithToken();
  let arr = [];
  const progress: { dto: CreateAchievementProgressDto; userId: string }[] = _.range(50).map(() => {
    let achievement = faker.helpers.arrayElement(achievements);
    let virtualDevice = faker.helpers.arrayElement(virtualDevices);

    while (includes(arr, `${achievement.id}-${virtualDevice.id}`)) {
      achievement = faker.helpers.arrayElement(achievements);
      virtualDevice = faker.helpers.arrayElement(virtualDevices);
    }
    arr.push(`${achievement.id}-${virtualDevice.id}`);

    const user = faker.helpers.arrayElement(users);
    const val = Math.random() > 0.8 ? 100 : faker.number.int({ min: 0, max: 100 });

    return {
      dto: {
        achievementTypeId: achievement.achievementType.id,
        achievementId: achievement.id,
        virtualDeviceId: virtualDevice.id,
        uid: user.id,
        progress: val,
        status: val === 100 ? ProgressStatus.FINISHED : ProgressStatus.UNFINISHED,
      },
      userId: user.id,
    };
  });

  await Promise.all(
    progress.map(async ({ dto, userId }) =>
      setTimeout(
        () => {
          pal.createAchievementProgress(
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
