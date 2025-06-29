import { fakerZH_CN as faker } from '@faker-js/faker';

import { CreateDeliveryRecordDto, createPushDeliveryRecord } from 'src/features/push/delivery-record';
import { collectMessageStatus, listMessages } from 'src/features/push/message';
import { listProviders, Provider } from 'src/features/push/provider';
import { getRecipient, listRecipients } from 'src/features/push/recipient';

export const cookDeliveryRecords = async (count: number = 50) => {
  const { total: totalMessages } = await listMessages({ limit: 1000 });

  (await Promise.all(Array.from({ length: count }))).map(async (_, index) => {
    let projectId: string | undefined = undefined;

    const { result: messages } = await listMessages({ limit: 1, offset: index % totalMessages });
    const message = messages[0];
    if (!message.channelConfig.length) return;
    if (message.project.id !== projectId) {
      projectId = message.project.id;
    }
    const channelTypes = message.channelConfig.map((config) => config.channelType);
    for (const type of channelTypes) {
      let provider: Provider | undefined = undefined;
      const { result: providers } = await listProviders({ projectId, channelType: [type], limit: 1 });
      if (providers.length) {
        provider = providers[0];
      } else break;
      if (!provider) return;
      let recipientIds = message.recipient;
      if (!recipientIds || !recipientIds.length) {
        const { result } = await listRecipients({ projectId, limit: 1000 });
        recipientIds = result.map((recipient) => recipient.id);
      }
      await Promise.all(
        Array.from({ length: recipientIds.length }).map(async (_, index) => {
          const recipient = await getRecipient(recipientIds[index]);
          const dto: CreateDeliveryRecordDto = {
            status: faker.helpers.arrayElement([
              'SENT',
              'PENDING',
              'SENDING',
              'DELIVERED',
              'READ',
              'FAILED',
              'REVOKED',
              'EXPIRED',
            ]),
            projectId,
            messageId: message.id,
            recipientId: recipientIds[index],
            providerId: provider.id,
            userId: recipient.userId,
            providerMsgId: faker.string.uuid(),
            errorCode: faker.internet.httpStatusCode({ types: ['clientError', 'serverError'] }).toString(),
            errorMessage: faker.lorem.sentence(),
            sendAt: new Date(),
            deliveredAt: faker.date.soon(),
            readAt: faker.date.soon(),
            retryCount: faker.number.int({ min: 0, max: 5 }),
            retryAt: faker.date.soon(),
            jobId: faker.string.uuid(),
            channelType: message.channelConfig[0].channelType,
          };
          await createPushDeliveryRecord(dto);
        })
      );
    }
    await collectMessageStatus(message.id);
  });
};
