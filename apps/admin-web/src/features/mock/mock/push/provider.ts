import { fakerZH_CN as faker } from '@faker-js/faker';

import { listPushProjects } from 'src/features/push/project';
import { createProvider, CreateProviderDto } from 'src/features/push/provider';

export const cookPushProviders = async (count: number = 10) => {
  const { result: projects } = await listPushProjects({ limit: 1000 });
  const projectIds = projects.map((project) => project.id);
  await Promise.all(
    Array.from({ length: count }).map(async () => {
      const dto: CreateProviderDto = {
        type: faker.helpers.arrayElement(['JIGUANG', 'UMENG', 'HUOSHAN']),
        status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE', 'ERROR']),
        projectId: faker.helpers.arrayElement(projectIds),
        name: faker.company.name(),
        code: faker.string.uuid(),
        auth: {
          appKey: faker.string.uuid(),
          appSecret: faker.string.uuid(),
          masterSecret: faker.string.uuid(),
          appId: faker.string.uuid(),
          accessKeyId: faker.string.uuid(),
          accessKeySecret: faker.string.uuid(),
          serverKey: faker.string.uuid(),
          certificates: [
            {
              environment: faker.helpers.arrayElement(['DEVELOPMENT', 'PRODUCTION']),
              type: faker.helpers.arrayElement(['APNS', 'FCM']),
              content: faker.string.uuid(),
              password: faker.string.uuid(),
            },
          ],
          extra: JSON.stringify({
            key1: faker.string.uuid(),
            key2: faker.string.numeric(5),
            key3: faker.date.recent().toISOString(),
          }),
        },
      };
      await createProvider(dto);
    })
  );
};
