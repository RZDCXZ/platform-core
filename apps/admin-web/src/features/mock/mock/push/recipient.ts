import { fakerZH_CN as faker } from '@faker-js/faker';

import { listProviders } from 'src/features/push/provider';
import { createRecipient } from 'src/features/push/recipient';

import { getUsersWithToken } from '../..';

export const cookRecipients = async (count: number = 30) => {
  const { result: providers } = await listProviders({ limit: 1000 });

  const projectIds = providers.map((provider) => provider.project.id);

  const users = await getUsersWithToken();

  for (const user of users) {
    const projectId = faker.helpers.arrayElement(projectIds);
    await createRecipient({
      userId: user.id,
      projectId: projectId,
      email: user.email,
      phone: user.phone,
    });
  }
};
