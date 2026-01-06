import { faker } from "@faker-js/faker";
import {
  createFigurine,
  CreateFigurineDto,
  listCharacters,
} from "@haivivi/pal-sdk-ts-fetch";
import { times } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookFigurines = async (count: number = 100) => {
  const charactersResp = await listCharacters({ query: { _limit: 1000 } });
  const characters = charactersResp.data.map((d) => d.id);
  const riv = [
    "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/resource/1748360522012_f504bd4f.riv",
    "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/resource/1748363121634_8f8df0bd.riv",
  ];
  const mp4 = [
    "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/resource/1748360525288_d8c3c151.mp4",
    "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/resource/1748363158255_735ff2a3.mov",
    "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/resource/1748363189915_a8d69e1b.mp4",
  ];
  const gif = [
    "https://media.giphy.com/media/3o6Zt6ML6BklcajjsA/giphy.gif",
    "https://media.giphy.com/media/xT0xezQGU5xCDJuCPe/giphy.gif",
  ];
  await Promise.all(
    times(count).map(() =>
      limit(async () => {
        const dto: CreateFigurineDto = {
          characterId: faker.helpers.arrayElement(characters),
          name: faker.person.fullName(),
          figure: {
            image: {
              mimeType: "image/png",
              url: faker.image.personPortrait(),
            },
            mp4: {
              mimeType: "video/mp4",
              url: faker.helpers.arrayElement(mp4),
            },
            riv: {
              mimeType: "application/rive",
              url: faker.helpers.arrayElement(riv),
            },
            gif: {
              mimeType: "image/gif",
              url: faker.helpers.arrayElement(gif),
            },
          },
          cover: {
            image: {
              mimeType: "image/png",
              url: faker.image.personPortrait(),
            },
            mp4: {
              mimeType: "video/mp4",
              url: faker.helpers.arrayElement(mp4),
            },
            riv: {
              mimeType: "application/rive",
              url: faker.helpers.arrayElement(riv),
            },
            gif: {
              mimeType: "image/gif",
              url: faker.helpers.arrayElement(gif),
            },
          },
          avatar: {
            image: {
              mimeType: "image/png",
              url: faker.image.personPortrait(),
            },
            mp4: {
              mimeType: "video/mp4",
              url: faker.helpers.arrayElement(mp4),
            },
            riv: {
              mimeType: "application/rive",
              url: faker.helpers.arrayElement(riv),
            },
            gif: {
              mimeType: "image/gif",
              url: faker.helpers.arrayElement(gif),
            },
          },
        };
        await safeCreate(() => createFigurine({ body: dto }));
      }),
    ),
  );
};
