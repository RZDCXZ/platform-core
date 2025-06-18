import { faker } from '@faker-js/faker';
import { CreateUserFigurineTokenDto } from '@haivivi/pal-sdk-ts';
import { times } from 'lodash';

import { pal } from 'src/services';

export const cookUserFigurineTokens = async (count: number = 10) => {
  const figurinesResp = await pal.listFigurine({ _limit: 1000 });
  const figurines = figurinesResp.data.map((d) => d.id);
  const usersResp = await pal.listUsers({ _limit: 1000 });
  const users = usersResp.data.map((d) => d.id);

  await Promise.all(
    times(count).map(async () => {
      const dto: CreateUserFigurineTokenDto = {
        figurineId: faker.helpers.arrayElement(figurines),
        owner: faker.helpers.arrayElement(users),
        nickname: faker.person.firstName(),
      };
      await pal.createUserFigurineToken({ body: dto });
    })
  );
};
