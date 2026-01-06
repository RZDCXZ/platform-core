import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createPod,
  CreatePodDto,
  listVirtualDevices,
  PodType,
} from "@haivivi/pal-sdk-ts-fetch";

import { times } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookPods = async (count: number = 50) => {
  const podTypes: PodType[] = ["INTERCOM", "CHAT"];

  const virtualDevicesResp = await listVirtualDevices({
    query: { _limit: 1000 },
  });
  const virtualDevices = virtualDevicesResp.data;
  await Promise.all(
    times(count).map(() =>
      limit(async () => {
        const owner = faker.helpers.arrayElement(virtualDevices);
        const podType = faker.helpers.arrayElement(podTypes);

        // 生成开放时间（可选）
        const hasOpenTime = faker.datatype.boolean({ probability: 0.3 });
        let openTime;

        if (hasOpenTime) {
          const startHour = faker.number.int({ min: 8, max: 20 });
          const endHour = faker.number.int({ min: startHour + 1, max: 23 });
          openTime = {
            start: `${startHour.toString().padStart(2, "0")}:00`,
            end: `${endHour.toString().padStart(2, "0")}:00`,
          };
        }

        const dto: CreatePodDto = {
          title: faker.helpers.arrayElement([
            `${faker.person.firstName()}的聊天室`,
            `${faker.company.name()}群聊`,
            `${faker.music.genre()}爱好者群`,
            `${faker.location.city()}同城群`,
            `${faker.animal.type()}爱好者`,
            `学习交流群`,
            `技术讨论组`,
            `游戏战队`,
            `美食分享`,
            `旅行交流群`,
          ]),
          type: podType,
          settings: {
            requireApproval: faker.datatype.boolean({ probability: 0.6 }),
            openTime: openTime,
          },
          ownerId: owner.id,
        };

        await safeCreate(() => createPod({ body: dto }));
      }),
    ),
  );
};
