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

  const users = await getUsersWithToken();
  const userRecipientMap = new Map<string, Recipient>();

  // 构建 project => messages 映射
  const messagesByProjectId = new Map<string, typeof messages>();
  for (const msg of messages) {
    if (!messagesByProjectId.has(msg.project.id)) {
      messagesByProjectId.set(msg.project.id, []);
    }
    messagesByProjectId.get(msg.project.id)!.push(msg);
  }

  // 构建 project => providers 映射
  const providersByProjectId = new Map<string, typeof providers>();
  for (const provider of providers) {
    if (!providersByProjectId.has(provider.project.id)) {
      providersByProjectId.set(provider.project.id, []);
    }
    providersByProjectId.get(provider.project.id)!.push(provider);
  }

  // 串行创建 recipient，确保 projectId 记录正确
  for (const user of users) {
    const projectId = faker.helpers.arrayElement(projects).id;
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

  const allCombos: Array<[string, MessageChannel]> = [];

  for (const user of users) {
    for (const channel of Object.values(MessageChannel)) {
      allCombos.push([user.id, channel]);
    }
  }

  faker.helpers.shuffle(allCombos); // 打乱顺序

  await Promise.all(
    allCombos.slice(0, count).map(async ([userId, channel]) => {
      const recipient = userRecipientMap.get(userId);
      if (!recipient) return;

      const { project } = recipient;
      const projectId = project.id;
      const projectMessages = messagesByProjectId.get(projectId) || [];
      const projectProviders = providersByProjectId.get(projectId) || [];

      if (projectMessages.length === 0 || projectProviders.length === 0) return;

      const messageId = faker.helpers.arrayElement(projectMessages).id;
      const providerId = faker.helpers.arrayElement(projectProviders).id;

      const dto: CreateDeliveryRecordDto = {
        messageId,
        userId,
        recipientId: recipient.id,
        projectId,
        providerId,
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
