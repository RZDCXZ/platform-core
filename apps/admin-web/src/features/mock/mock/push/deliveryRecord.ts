import { fakerZH_CN as faker } from '@faker-js/faker';

import { CreateDeliveryRecordDto, createPushDeliveryRecord } from 'src/features/push/delivery-record';
import { listMessages } from 'src/features/push/message';
import { listPushProjects } from 'src/features/push/project';
import { listProviders } from 'src/features/push/provider';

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
    MKT_SMS = 'MKT_SMS',
    MKT_EMAIL = 'MKT_EMAIL',
  }
  const { result: projects } = await listPushProjects({ limit: 1000 });
  const { result: messages } = await listMessages({ limit: 1000 });
  const { result: providers } = await listProviders({ limit: 1000 });

  const projectIds = projects.map((project) => project.id);
  const messageIds = messages.map((message) => message.id);
  const providerIds = providers.map((provider) => provider.id);

  const users = await getUsersWithToken();

  await Promise.all(
    Array.from({ length: count }).map(async () => {
      const dto: CreateDeliveryRecordDto = {
        messageId: faker.helpers.arrayElement(messageIds),
        projectId: faker.helpers.arrayElement(projectIds),
        providerId: faker.helpers.arrayElement(providerIds),
        userId: faker.helpers.arrayElement(users).id,
        channel: faker.helpers.arrayElement(Object.values(MessageChannel)), // 随机选择一个消息渠道
        language: 'zh-CN', // 固定为中文
        status: faker.helpers.arrayElement(Object.values(DeliveryStatus)), // 随机选择一个状态
        platform: faker.helpers.arrayElement(['iOS', 'Android', 'Web']), // 随机选择一个平台
        errorCode: faker.string.numeric(4), // 随机生成一个错误码
        sendAt: faker.date.past(), // 随机生成一个过去的日期
        deliveredAt: faker.date.past(), // 随机生成一个过去的日期
        readAt: faker.date.past(), // 随机生成一个过去的日期
        retryCount: faker.number.int({ min: 0, max: 5 }), // 随机生成重试次数
        retryAt: faker.date.future(), // 随机生成一个未来的日期
        createdAt: faker.date.past(), // 随机生成一个过去的日期
        updatedAt: faker.date.past(), // 随机生成一个过去的日期
      };
      await createPushDeliveryRecord(dto);
    })
  );
};
