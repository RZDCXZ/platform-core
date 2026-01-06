import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createChatTopic,
  CreateChatTopicDto,
  listTunedLlm,
} from "@haivivi/pal-sdk-ts-fetch";
import { times } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookChatTopics = async (count: number = 100) => {
  const tunedLLMsResp = await listTunedLlm({ query: { _limit: 10 } });
  const tunedLLMs = tunedLLMsResp.data.map((d) => d.id);
  await Promise.all(
    times(count).map(() =>
      limit(async () => {
        const dto: CreateChatTopicDto = {
          title: faker.word.noun(),
          subtitle: faker.lorem.sentence(),
          avatarUrl: faker.image.personPortrait(),
          coverImageUrl: faker.image.url(),
          description: faker.lorem.paragraph(),
          prompt: faker.word.noun(),
          tunedLLMId: faker.helpers.arrayElement(tunedLLMs),
        };
        await safeCreate(() => createChatTopic({ body: dto }));
      }),
    ),
  );
};
