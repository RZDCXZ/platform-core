import { fakerZH_CN as faker } from '@faker-js/faker';

import { createChannel, CreateChannelDto } from 'src/features/push/channel';
import { listPushProjects } from 'src/features/push/project';
import { listProviders } from 'src/features/push/provider';

export const cookPushChannels = async (count: number = 10) => {
  const { result: projects } = await listPushProjects({ limit: 1000 });
  const { result: providers } = await listProviders({ limit: 1000 });
  const projectIds = projects.map((project) => project.id);
  const providerIds = providers.map((provider) => provider.id);
  await Promise.all(
    Array.from({ length: count }).map(async () => {
      const dto: CreateChannelDto = {
        type: faker.helpers.arrayElement(['APP_PUSH', 'SMS', 'EMAIL', 'INBOX', 'MKT_SMS', 'MKT_EMAIL']),
        status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE']),
        projectId: faker.helpers.arrayElement(projectIds),
        name: faker.company.name(),
        providerIds: faker.helpers.arrayElements(providerIds, faker.number.int({ min: 1, max: 3 })),
        statusMessage: faker.lorem.sentence(),
      };
      await createChannel(dto);
    })
  );
};
