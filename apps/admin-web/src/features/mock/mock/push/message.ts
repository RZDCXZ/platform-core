import { fakerZH_CN as faker } from '@faker-js/faker';

import {
  createMessage,
  CreateMessageDto,
  EmailMsgChannelConfig,
  MktEmailMsgChannelConfig,
  MktSmsMsgChannelConfig,
  SmsMsgChannelConfig,
} from 'src/features/push/message';
import { listPushProjects } from 'src/features/push/project';
import { listProviders } from 'src/features/push/provider';
import { listRecipients } from 'src/features/push/recipient';
import { listSMSTemplates } from 'src/features/push/sms-template';

export const cookPushMessages = async (count: number = 10) => {
  const { result: projects } = await listPushProjects({ limit: 1000 });

  const { result: providers } = await listProviders({ limit: 1000 });
  const { result: smsTemplates } = await listSMSTemplates({ limit: 1000 });
  const { result: recipients } = await listRecipients({ limit: 1000 });

  await Promise.all(
    Array.from({ length: count }).map(async () => {
      const project = faker.helpers.arrayElement(projects);
      const projectProviders = providers.filter((p) => p.project.id === project.id);
      const projectRecipients = recipients.filter((r) => r.project.id === project.id);
      const projectTemplates = smsTemplates.filter((t) => t.project.id === project.id);

      if (projectProviders.length === 0 || projectRecipients.length === 0 || projectTemplates.length === 0) {
        return;
      }

      const provider = faker.helpers.arrayElement(projectProviders);
      const template = faker.helpers.arrayElement(projectTemplates);
      const selectedRecipients = faker.helpers.arrayElements(
        projectRecipients,
        faker.number.int({ min: 1, max: Math.min(5, projectRecipients.length) })
      );

      const now = new Date();
      const scheduledAt = faker.date.future({ refDate: now });
      const expiresAt = faker.date.future({ refDate: scheduledAt });

      const channelConfigs: Array<
        SmsMsgChannelConfig | MktSmsMsgChannelConfig | EmailMsgChannelConfig | MktEmailMsgChannelConfig
      > = [];

      // 添加 SMS 或 MKTSMS 配置
      if (provider.channelConfig?.sms?.signatures?.length > 0) {
        channelConfigs.push({
          channelType: faker.helpers.arrayElement(['SMS', 'MKTSMS']),
          smsTemplateId: template.id,
          signature: faker.helpers.arrayElement(provider.channelConfig.sms.signatures),
        });
      }

      // 添加 EMAIL 或 MKTEMAIL 配置
      channelConfigs.push({
        channelType: faker.helpers.arrayElement(['EMAIL', 'MKTEMAIL']),
        emailType: faker.helpers.arrayElement(['NODEMAILER', 'POSTMARK']),
        content: faker.lorem.paragraph(),
      });

      const dto: CreateMessageDto = {
        projectId: project.id,
        title: faker.commerce.productName(),
        tags: faker.helpers.arrayElements(['tag1', 'tag2', 'tag3']),
        recipient: selectedRecipients.map((r) => r.userId),
        channelConfig: channelConfigs,
        expiresAt,
        scheduledAt,
        publish: false,
      };

      await createMessage(dto);
    })
  );
};
