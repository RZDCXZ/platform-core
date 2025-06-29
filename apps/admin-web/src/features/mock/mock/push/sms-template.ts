import { fakerZH_CN as faker } from '@faker-js/faker';

import { listProviders } from 'src/features/push/provider';
import { createSMSTemplate, CreateSMSTemplateDto } from 'src/features/push/sms-template';

export const cookSMSTemplates = async () => {
  const { result: providers } = await listProviders({ limit: 1000, channelType: ['SMS', 'MKTSMS'] });
  const createTemplate = async (provider) => {
    const dto: CreateSMSTemplateDto = {
      type: faker.helpers.arrayElement(['VERIFICATION', 'NOTIFICATION', 'MARKETING']),
      projectId: provider.project.id,
      providerId: provider.id,
      name: faker.commerce.productName(),
      providerTemplateId: faker.string.uuid(),
      description: faker.lorem.sentence(),
    };
    await createSMSTemplate(dto);
  };

  await Promise.all(providers.map(createTemplate));
};
