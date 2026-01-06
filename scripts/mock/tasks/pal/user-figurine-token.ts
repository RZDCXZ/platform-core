import { faker } from "@faker-js/faker";
import {
  createUserFigurineToken,
  CreateUserFigurineTokenDto,
  listFigurine,
  listUsers,
} from "@haivivi/pal-sdk-ts-fetch";
import { times } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookUserFigurineTokens = async (count: number = 100) => {
  const figurinesResp = await listFigurine({ query: { _limit: 1000 } });
  const figurines = figurinesResp.data.map((d) => d.id);
  const usersResp = await listUsers({ query: { _limit: 1000 } });
  const users = usersResp.data.map((d) => d.id);

  await Promise.all(
    times(count).map(() =>
      limit(async () => {
        const dto: CreateUserFigurineTokenDto = {
          figurineId: faker.helpers.arrayElement(figurines),
          owner: faker.helpers.arrayElement(users),
          nickname: faker.person.firstName(),
        };
        await safeCreate(() => createUserFigurineToken({ body: dto }));
      }),
    ),
  );
};
