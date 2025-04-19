import { fakerZH_CN as faker } from '@faker-js/faker';
import { CreatePlanDto, PlanChannel, PlanChannelItem, PlanPeriod, PlanType } from '@haivivi/pal-sdk-ts';
import { random, range } from 'lodash';

import { pal } from 'src/services';

const cookChannels = (): PlanChannelItem[] => {
  const channels = Object.values(PlanChannel).filter((c) => c !== PlanChannel.DEVICE_FIRST_BIND);

  return faker.helpers.arrayElements(channels, random(1, 3)).map((item) => ({
    channel: item,
    config: faker.finance.accountNumber(),
  }));
};

export const cookPlans = async (count = 30) => {
  const randomModels: CreatePlanDto[] = range(count).map((index) => {
    return {
      name: `套餐${index + 1}`,
      channelItems: cookChannels(),
      type: faker.helpers.arrayElement(Object.values(PlanType)),
      period: faker.helpers.arrayElement(Object.values(PlanPeriod)),
      originalPrice: faker.finance.amount({ min: 10, max: 50 }),
      discountPrice: faker.finance.amount({ min: 10, max: 50 }),
      firsttimePrice: faker.finance.amount({ min: 10, max: 50 }),
      enableFirsttimePrice: faker.helpers.arrayElement([true, false]),
    };
  });

  await Promise.all(
    randomModels.map(async (item) =>
      pal.createPlan({
        body: item,
      })
    )
  );

  await pal.createPlan({
    body: {
      name: `套餐 首绑`,
      channelItems: [
        {
          channel: PlanChannel.DEVICE_FIRST_BIND,
          config: faker.finance.accountNumber(),
        },
      ],
      type: faker.helpers.arrayElement(Object.values(PlanType)),
      period: faker.helpers.arrayElement(Object.values(PlanPeriod)),
      originalPrice: faker.finance.amount({ min: 10, max: 50 }),
      discountPrice: faker.finance.amount({ min: 10, max: 50 }),
      firsttimePrice: faker.finance.amount({ min: 10, max: 50 }),
      enableFirsttimePrice: faker.helpers.arrayElement([true, false]),
    },
  });
};
