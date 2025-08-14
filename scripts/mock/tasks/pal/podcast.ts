import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createPodcast,
  CreatePodcastDto,
  listTunedLlm,
} from "@haivivi/pal-sdk-ts-fetch";
import { lodash } from "@repo/ts-utils/lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";

const limit = pLimit(settings.concurrency);

export const cookPodcasts = async (count: number = 30) => {
  const tunedLLMsResp = await listTunedLlm({ query: { _limit: 10 } });
  const tunedLLMs = tunedLLMsResp.data.map((d) => d.id);

  await Promise.all(
    lodash.times(count).map(() =>
      limit(async () => {
        const dto: CreatePodcastDto = {
          title: `${faker.word.adjective()}${faker.word.noun()}`,
          description: faker.lorem.paragraph(),
          prompt: faker.lorem.sentences(2),
          tunedLLMId: faker.helpers.arrayElement(tunedLLMs),
          virtualDeviceCount: faker.number.int({ min: 10, max: 500 }),
          mediaAssets: {
            cover: {
              image: {
                url: `${faker.image.url({ width: 400, height: 400 })}.jpg`,
              },
            },
          },
          settings: {
            openTime: {
              start: `${faker.number.int({ min: 8, max: 12 }).toString().padStart(2, "0")}:${faker.helpers.arrayElement(["00", "30"])}`,
              end: `${faker.number.int({ min: 13, max: 18 }).toString().padStart(2, "0")}:${faker.helpers.arrayElement(["00", "30"])}`,
            },
          },
        };
        await createPodcast({ body: dto });
      }),
    ),
  );
};
