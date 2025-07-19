import { fakerZH_CN as faker } from '@faker-js/faker';

import { createMessage, CreateMessageDto, MessageChannelConfig } from 'src/features/push/message';
import { listProviders } from 'src/features/push/provider';
import { listRecipients } from 'src/features/push/recipient';
import { listSMSSignatures } from 'src/features/push/sms-signature';
import { listSMSTemplates } from 'src/features/push/sms-template';

export const cookPushMessages = async (count: number = 50) => {
  const { total: totalProviders } = await listProviders({ limit: 1000 });
  await Promise.all(
    Array.from({ length: count }).map(async (_, index) => {
      const { result: providers } = await listProviders({ limit: 1, offset: index % totalProviders });
      const provider = providers[0];
      if (!provider.channelConfig || Object.keys(provider.channelConfig).length === 0) {
        return;
      }
      const projectId = provider.project.id;
      const { result: templates } = await listSMSTemplates({ providerId: provider.id });
      const { result: recipients } = await listRecipients({ limit: 1000, projectId });
      const { result: signatures } = await listSMSSignatures({ providerId: provider.id });
      const recipientIds = recipients.map((recipient) => recipient.id);
      const scheduledAt = faker.date.soon();
      const baseChannelConfig = [];

      for (const key of Object.keys(provider.channelConfig)) {
        if (key === 'sms' && templates.length) {
          baseChannelConfig.push({
            channelType: 'SMS',
            language: faker.helpers.arrayElement(['zh', 'en', 'ja', 'ko', 'es']),
            smsTemplateId: templates[0].id,
            signatureId: signatures[0].id,
          } as MessageChannelConfig);
        } else if (key === 'marketSms' && templates.length) {
          baseChannelConfig.push({
            channelType: 'MKTSMS',
            language: faker.helpers.arrayElement(['zh', 'en', 'ja', 'ko', 'es']),
            smsTemplateId: templates[0].id,
            signatureId: signatures[0].id,
          } as MessageChannelConfig);
        } else if (key === 'email') {
          baseChannelConfig.push({
            title: faker.lorem.sentence(),
            channelType: 'EMAIL',
            language: faker.helpers.arrayElement(['zh', 'en', 'ja', 'ko', 'es']),
            emailType: 'NODEMAILER',
            content: faker.lorem.paragraph(),
          } as MessageChannelConfig);
        } else if (key === 'marketEmail') {
          baseChannelConfig.push({
            title: faker.lorem.sentence(),
            channelType: 'MKTEMAIL',
            language: faker.helpers.arrayElement(['zh', 'en', 'ja', 'ko', 'es']),
            emailType: 'POSTMARK',
            content: faker.lorem.paragraph(),
          } as MessageChannelConfig);
        }
      }
      if (baseChannelConfig.length === 0) return; //如果提供商没有配置则跳过
      const channelConfig = faker.helpers.arrayElements(baseChannelConfig, { min: 1, max: baseChannelConfig.length });
      const dto: CreateMessageDto = {
        projectId,
        title: faker.commerce.productName(),
        tags: faker.helpers.arrayElements(['tag1', 'tag2', 'tag3']),
        channelConfig,
        scheduledAt,
        expiresAt: faker.date.soon({ days: 10, refDate: scheduledAt }),
        publish: false,
        recipient: faker.helpers.arrayElements(recipientIds, { min: 0, max: recipientIds.length }),
      };

      await createMessage(dto);
    })
  );
};
