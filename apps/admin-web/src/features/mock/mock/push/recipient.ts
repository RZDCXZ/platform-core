import { fakerZH_CN as faker } from '@faker-js/faker';

import { listPushProjects } from 'src/features/push/project';
import { createRecipient } from 'src/features/push/recipient';

import { getUsersWithToken } from '../..';

export const cookRecipients = async (count: number = 30) => {
  const { result: projects } = await listPushProjects({ limit: 1000 });

  const projectIds = projects.map((project) => project.id);

  const users = await getUsersWithToken();

  for (const user of users) {
    const projectId = faker.helpers.arrayElement(projectIds);
    await createRecipient({
      userId: user.id,
      projectId: projectId,
      email: user.email,
      phone: user.phone,
      language: user.language ? [user.language] : ['zh-CN'],
      preferences: {
        notification: {
          blockedNotificationTags: ['test'],
        },
      },
    });
  }
};
