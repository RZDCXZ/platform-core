import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createAlbum,
  CreateAlbumDto,
  listLabels,
} from "@haivivi/pal-sdk-ts-fetch";
import { times } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
import { getUsersWithToken } from "../index";
const limit = pLimit(settings.concurrency);

export const cookAlbums = async (count: number = 50) => {
  const users = await getUsersWithToken();
  const labelResp = await listLabels({ query: { _limit: 50 } });
  const labelIds = labelResp.data.map((item) => item.id);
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
        const dto: CreateAlbumDto = {
          title: faker.word.words(5),
          description: faker.lorem.sentences(),
          bgColor: faker.color.rgb(),
          labelIds: faker.helpers.arrayElements(labelIds),
          albumAssets: {
            background: {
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
          },
        };
        await safeCreate(() => createAlbum({ body: dto }));
      }),
    ),
  );
};
