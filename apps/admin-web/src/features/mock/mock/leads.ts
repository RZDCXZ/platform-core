import { fakerZH_CN as faker } from '@faker-js/faker';
import { CreateLeadsDto } from '@haivivi/pms-sdk-ts';
import { range } from 'lodash';

import { pms } from 'src/services';

export const cookLeads = async (count = 50) => {
  const randomModels: CreateLeadsDto[] = range(count).map(() => {
    return {
      email: faker.internet.email(),
    };
  });

  await Promise.all(
    randomModels.map(async (item) => {
      await pms.createLeads({
        body: item,
      });
    })
  );
};
