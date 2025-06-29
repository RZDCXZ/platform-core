import { fakerZH_CN as faker } from '@faker-js/faker';
import { uniq } from 'lodash';

import { listProviders } from 'src/features/push/provider';
import { createRecipient } from 'src/features/push/recipient';

import { getUsersWithToken } from '../..';

export const cookRecipients = async () => {
  const { result: providers } = await listProviders({ limit: 1000 });
  const projectIds = uniq(providers.map((provider) => provider.project.id));

  const users = await getUsersWithToken();

  await Promise.all(
    projectIds.map(async (projectId) => {
      const pickedUsers = faker.helpers.arrayElements(users, { min: 1, max: 10 });
      for (const user of pickedUsers) {
        await createRecipient({
          userId: user.id,
          projectId,
          email: user.email,
          phone: user.phone,
        });
      }
    })
  );
};
