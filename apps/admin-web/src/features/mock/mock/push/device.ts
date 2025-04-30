import { fakerZH_CN as faker } from '@faker-js/faker';

import { CreateDeviceDto, createPushDDevice } from 'src/features/push/device';
import { listPushProjects } from 'src/features/push/project';
import { listProviders } from 'src/features/push/provider';
import { listRecipients } from 'src/features/push/recipient';

import { getUsersWithToken } from '../..';

export const cookPushDevices = async (count: number = 30) => {
  const { result: projects } = await listPushProjects({ limit: 30 });

  const projectIds = projects.map((project) => project.id);

  const users = await getUsersWithToken();

  await Promise.all(
    Array.from({ length: count }).map(async () => {
      const projectId = faker.helpers.arrayElement(projectIds);
      const { result: receipents } = await listRecipients({ projectId });
      // 判断 receipents 是否为空
      if (!receipents || receipents.length === 0) {
        return; // 如果为空，直接返回，不执行后续逻辑
      }
      const userIds = receipents?.map((receipent) => receipent.userId);
      const { result: providers } = await listProviders({ projectId, limit: 10 });
      const providerIds = providers.map((provider) => provider.id);
      if (!providerIds || providerIds.length === 0) {
        return; // 如果为空，直接返回，不执行后续逻辑
      }

      const dto: CreateDeviceDto = {
        userId: faker.helpers.arrayElement(userIds),
        projectId: projectId,
        providerId: faker.helpers.arrayElement(providerIds),
        deviceToken: faker.string.alpha(5), // 设备令牌信息
        platform: faker.helpers.arrayElement(['iOS', 'Android', 'Web']),
        deviceModel: faker.string.uuid(), // 设备型号信息
        lastActiveTime: faker.date.past(),
        createAt: faker.date.past(),
        updateAt: faker.date.past(),
        deleteAt: faker.date.past(),
        createBy: faker.helpers.arrayElement(users).id,
      };
      await createPushDDevice(dto);
    })
  );
};
