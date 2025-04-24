import { fakerZH_CN as faker } from '@faker-js/faker';

import { CreateDeliveryRecordDto, createPushDeliveryRecord } from 'src/features/push/delivery-record';
import { listMessages } from 'src/features/push/message';
import { listPushProjects } from 'src/features/push/project';
import { listProviders } from 'src/features/push/provider';
import { createRecipient, Recipient } from 'src/features/push/recipient';

import { getUsersWithToken } from '../..';

export const cookDeliveryRecords = async (count: number = 30) => {
  enum DeliveryStatus {
    PENDING = 'PENDING',
    SENT = 'SENT',
    DELIVERED = 'DELIVERED',
    READ = 'READ',
    FAILED = 'FAILED',
  }

  enum MessageChannel {
    APP_PUSH = 'APP_PUSH',
    SMS = 'SMS',
    EMAIL = 'EMAIL',
    INBOX = 'INBOX',
  }
  const { result: projects } = await listPushProjects({ limit: 1000 });
  const { result: messages } = await listMessages({ limit: 1000 });
  const { result: providers } = await listProviders({ limit: 1000 });

  const projectIds = projects.map((project) => project.id);
  const messageIds = messages.map((message) => message.id);
  const providerIds = providers.map((provider) => provider.id);

  const users = await getUsersWithToken();
  const userRecipientMap = new Map<string, Recipient>();
  // 串行为每个用户创建 recipient，避免并发冲突
  for (const user of users) {
    const projectId = faker.helpers.arrayElement(projectIds);
    const recipient = await createRecipient({
      userId: user.id,
      projectId,
      email: user.email,
      phone: user.phone,
      language: user.language ? [user.language] : ['zh-CN'],
      preferences: {
        notification: {
          blockedNotificationTags: ['test'],
        },
      },
    });
    userRecipientMap.set(user.id, recipient);
  }

  const allCombos: Array<[string, string, MessageChannel]> = [];

  for (const messageId of messageIds) {
    for (const user of users) {
      for (const channel of Object.values(MessageChannel)) {
        allCombos.push([messageId, user.id, channel]);
      }
    }
  }
  faker.helpers.shuffle(allCombos); // 打乱顺序
  await Promise.all(
    allCombos.slice(0, count).map(async ([messageId, userId, channel]) => {
      const recipient = userRecipientMap.get(userId);
      const dto: CreateDeliveryRecordDto = {
        messageId,
        userId,
        recipientId: recipient!.id,
        projectId: faker.helpers.arrayElement(projectIds),
        providerId: faker.helpers.arrayElement(providerIds),
        channel,
        language: 'zh-CN',
        status: faker.helpers.arrayElement(Object.values(DeliveryStatus)),
        platform: faker.helpers.arrayElement(['iOS', 'Android', 'Web']),
        errorCode: faker.string.numeric(4),
        sendAt: faker.date.past(),
        deliveredAt: faker.date.past(),
        readAt: faker.date.past(),
        retryCount: faker.number.int({ min: 0, max: 5 }),
        retryAt: faker.date.future(),
        createdAt: faker.date.past(),
        updatedAt: faker.date.past(),
      };
      await createPushDeliveryRecord(dto);
    })
  );
};
