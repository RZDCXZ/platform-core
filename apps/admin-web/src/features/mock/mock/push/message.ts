import { fakerZH_CN as faker } from '@faker-js/faker';

import { createMessage, CreateMessageDto, MessageChannelConfig } from 'src/features/push/message';
import { listProviders } from 'src/features/push/provider';
import { listRecipients } from 'src/features/push/recipient';

export const cookPushMessages = async (count: number = 50) => {
  const { total: totalProviders } = await listProviders({ limit: 1000 });
  await Promise.all(
    Array.from({ length: count }).map(async (_, index) => {
      const { result: providers } = await listProviders({ limit: 1, offset: index % totalProviders });
      const provider = providers[0];
      const projectId = provider.project.id;
      const { result: recipients } = await listRecipients({ limit: 1000, projectId });
      const recipientIds = recipients.map((recipient) => recipient.id);
      const scheduledAt = faker.date.soon();
      const baseChannelConfig = [];
      if (!provider.channelConfig || Object.keys(provider.channelConfig).length === 0) {
        baseChannelConfig.push({
          channelType: 'MKTEMAIL',
          emailType: 'POSTMARK',
          title: faker.lorem.sentence(),
          content: faker.lorem.paragraph(),
        } as MessageChannelConfig);
      } else {
        switch (Object.keys(provider.channelConfig)[0]) {
          case 'sms':
            baseChannelConfig.push({
              channelType: 'SMS',
              signature: faker.helpers.arrayElement(provider.channelConfig.sms.signatures),
              smsTemplateId: faker.string.uuid(),
            } as MessageChannelConfig);
            break;
          case 'marketSms':
            baseChannelConfig.push({
              channelType: 'MKTSMS',
              signature: faker.helpers.arrayElement(provider.channelConfig.marketSms.signatures),
              smsTemplateId: faker.string.uuid(),
            } as MessageChannelConfig);
            break;
          case 'email':
            baseChannelConfig.push({
              channelType: 'EMAIL',
              emailType: 'NODEMAILER',
              title: faker.lorem.sentence(),
              content: faker.lorem.paragraph(),
            } as MessageChannelConfig);
            break;
          case 'marketEmail':
            baseChannelConfig.push({
              channelType: 'MKTEMAIL',
              emailType: 'POSTMARK',
              title: faker.lorem.sentence(),
              content: faker.lorem.paragraph(),
            } as MessageChannelConfig);
            break;
          default:
            break;
        }
      }

      const dto: CreateMessageDto = {
        projectId,
        title: faker.commerce.productName(),
        tags: faker.helpers.arrayElements(['tag1', 'tag2', 'tag3']),
        channelConfig: faker.helpers.arrayElements(baseChannelConfig),
        scheduledAt,
        expiresAt: faker.date.soon({ days: 10, refDate: scheduledAt }),
        publish: faker.datatype.boolean(),
        recipient: faker.helpers.arrayElements(recipientIds, { min: 0, max: recipientIds.length }),
      };

      await createMessage(dto);
    })
  );
};
