import { fakerZH_CN as faker } from '@faker-js/faker';

// import { listPartners } from 'src/features/partner';
import { createPushProject, CreatePushProjectDto } from 'src/features/push/project';

export const cookPushProjects = async (count: number = 30) => {
  // const { result: partners } = await listPartners({ limit: 1000 });
  // const partnerKeys = partners.map((partner) => partner.loginNsKey);

  await Promise.all(
    Array.from({ length: count }).map(async () => {
      const dto: CreatePushProjectDto = {
        status: faker.helpers.arrayElement(['ENABLED', 'DISABLED']),
        projectKey: faker.string.uuid(),
        name: faker.company.name(),
        description: faker.lorem.sentence(),
        icon: faker.image.avatar(),
        // partner: faker.helpers.arrayElement(partnerKeys),
      };
      await createPushProject(dto);
    })
  );
};
