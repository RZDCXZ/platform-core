import { faker } from "@faker-js/faker";
import {
  createUserFigurineToken,
  CreateUserFigurineTokenDto,
  listFigurine,
  listUsers,
} from "@haivivi/pal-sdk-ts-fetch";
import { lodash } from "@repo/ts-utils/lodash";
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookUserFigurineTokens = async (count: number = 10) => {
  const figurinesResp = await listFigurine({ query: { _limit: 1000 } });
  const figurines = figurinesResp.data.map((d) => d.id);
  const usersResp = await listUsers({ query: { _limit: 1000 } });
  const users = usersResp.data.map((d) => d.id);

  await Promise.all(
    lodash.times(count).map(() => limit(async () => {
      const dto: CreateUserFigurineTokenDto = {
        figurineId: faker.helpers.arrayElement(figurines),
        owner: faker.helpers.arrayElement(users),
        nickname: faker.person.firstName(),
      };
      await createUserFigurineToken({ body: dto });
    })),
  );
};
