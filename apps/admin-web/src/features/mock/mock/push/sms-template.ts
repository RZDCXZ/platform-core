import { fakerZH_CN as faker } from '@faker-js/faker';

import { listPushProjects } from 'src/features/push/project';
import { listProviders } from 'src/features/push/provider';
import { createSMSTemplate, CreateSMSTemplateDto } from 'src/features/push/sms-template';

export const cookSMSTemplates = async (count: number = 20) => {
  const { result: projects } = await listPushProjects({ limit: 1000 });
  const { result: providers } = await listProviders({ limit: 1000 });
  const createTemplate = async () => {
    const project = faker.helpers.arrayElement(projects);
    const projectProviders = providers.filter((provider) => provider.project.id === project.id);

    if (projectProviders.length === 0) {
      console.warn(`No providers found for project ${project.id}. Retrying with a new project.`);
      await createTemplate();
      return;
    }
    const provider = faker.helpers.arrayElement(projectProviders);
    const dto: CreateSMSTemplateDto = {
      type: faker.helpers.arrayElement(['VERIFICATION', 'NOTIFICATION', 'MARKETING']),
      projectId: project.id,
      providerId: provider.id,
      name: faker.commerce.productName(),
      providerTemplateId: faker.string.uuid(),
      description: faker.lorem.sentence(),
    };
    await createSMSTemplate(dto);
  };

  await Promise.all(Array.from({ length: count }).map(createTemplate));
};
