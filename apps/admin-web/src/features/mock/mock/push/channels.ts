import { fakerZH_CN as faker } from '@faker-js/faker';

import { createChannel, CreateChannelDto } from 'src/features/push/channel';
import { listPushProjects } from 'src/features/push/project';
import { listProviders } from 'src/features/push/provider';

export const cookPushChannels = async (count: number = 10) => {
  const { result: projects } = await listPushProjects({ limit: 1000 });
  const { result: providers } = await listProviders({ limit: 1000 });

  const createChannelWithProvider = async () => {
    const project = faker.helpers.arrayElement(projects);
    const projectProviders = providers.filter((provider) => provider.project.id === project.id);

    if (projectProviders.length === 0) {
      console.warn(`No providers found for project ${project.id}. Retrying with a new project.`);
      await createChannelWithProvider();
      return;
    }

    const providerIds = projectProviders.map((provider) => provider.id);
    const dto: CreateChannelDto = {
      type: faker.helpers.arrayElement(['MKTEMAIL', 'SMS', 'EMAIL', 'MKTSMS']),
      status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE']),
      projectId: project.id,
      name: faker.company.name(),
      providerIds: faker.helpers.arrayElements(providerIds, faker.number.int({ min: 1, max: 3 })),
      statusMessage: faker.lorem.sentence(),
    };
    await createChannel(dto);
  };

  await Promise.all(Array.from({ length: count }).map(createChannelWithProvider));
};
