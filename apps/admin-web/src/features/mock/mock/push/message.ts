import { fakerZH_CN as faker } from '@faker-js/faker';

import { createMessage, CreateMessageDto } from 'src/features/push/message';
import { listPushProjects } from 'src/features/push/project';

export const cookPushMessages = async (count: number = 10) => {
  const { result: projects } = await listPushProjects({ limit: 1000 });
  const projectIds = projects.map((project) => project.id);
  await Promise.all(
    Array.from({ length: count }).map(async () => {
      const total = faker.number.int({ min: 0, max: 100 });
      const sent = faker.number.int({ min: 0, max: total });
      const failed = faker.number.int({ min: 0, max: total - sent });
      const delivered = faker.number.int({ min: 0, max: sent });
      const read = faker.number.int({ min: 0, max: delivered });
      const dto: CreateMessageDto = {
        status: faker.helpers.arrayElement(['DRAFT', 'PENDING', 'SENDING', 'SENT', 'FAILED', 'REVOKED', 'EXPIRED']),
        projectId: faker.helpers.arrayElement(projectIds),
        title: faker.commerce.productName(),
        tags: faker.helpers.arrayElements(['tag1', 'tag2', 'tag3']),
        statusSummary: {
          recipientCount: total, // 总接收者数
          sentCount: sent, // 发送成功数
          deliveredCount: delivered, // 送达数
          readCount: read, // 已读数
          failedCount: failed, // 发送失败数
        },
        scheduledAt: faker.date.future(),
        expiresAt: faker.date.soon(),
        recipients: {},
      };
      await createMessage(dto);
    })
  );
};
