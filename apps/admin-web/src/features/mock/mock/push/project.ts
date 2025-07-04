import { fakerZH_CN as faker } from '@faker-js/faker';

import { createPushProject, CreatePushProjectDto } from 'src/features/push/project';

export const cookPushProjects = async (count: number = 10) => {
  await Promise.all(
    Array.from({ length: count }).map(async () => {
      const dto: CreatePushProjectDto = {
        status: faker.helpers.arrayElement(['ENABLED', 'DISABLED']),
        key: faker.string.uuid(),
        name: faker.company.name(),
        description: faker.lorem.sentence(),
        icon: faker.image.avatar(),
        bundleId: faker.string.uuid(),
      };
      await createPushProject(dto);
    })
  );
};
