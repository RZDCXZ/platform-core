import { fakerZH_CN as faker } from "@faker-js/faker";

import {
  createProject,
  createProjectGear,
  registerProjectAgent,
} from "@haivivi/aiot-sdk-ts-fetch";
import { listDevices } from "@haivivi/pms-sdk-ts-fetch";
import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { getUsersWithToken } from "../index";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookProjects = async (count: number = 100) => {
  const users = await getUsersWithToken();
  const devicesResp = await listDevices({ query: { _limit: 1000 } });
  const devices = devicesResp.data;

  // 用于全局去重
  const usedDeviceEids = new Set<string>();

  await Promise.all(
    range(count).map((_) =>
      limit(async () => {
        const user = faker.helpers.arrayElement(users);
        const res = await safeCreate(() =>
          createProject({
            body: {
              name: faker.commerce.productName(),
              key: faker.string.uuid(),
              desc: faker.lorem.sentence(),
              collaborators: faker.helpers
                .arrayElements(
                  users.filter((u) => u.id !== user.id),
                  { min: 0, max: 3 },
                )
                .map((user) => user.id),
            },
          }),
        );

        if (!res) return; // 跳过已存在的记录
        const project = res.data;

        // 过滤掉已用过的 device
        const availableDevices = devices.filter(
          (d) => !usedDeviceEids.has(d.eid),
        );
        const ds = faker.helpers.arrayElements(availableDevices, {
          min: 0,
          max: Math.min(availableDevices.length, 11),
        });

        for (let i = 0; i < ds.length; i++) {
          const device = ds[i];
          usedDeviceEids.add(device?.eid ?? ""); // 标记为已用
          const gearResp = await safeCreate(() =>
            createProjectGear({
              path: { projectSearchCriteria: `key:${project.key}` },
              body: {
                eid: device?.eid + `-${project.key}`,
                sn: device?.sn ?? "",
              },
            }),
          );

          if (!gearResp) continue; // 跳过已存在的记录
          const gear = gearResp.data;
          await safeCreate(() =>
            registerProjectAgent({
              path: { projectSearchCriteria: `key:${project.key}` },
              body: {
                gearId: gear.id,
              },
            }),
          );
        }
      }),
    ),
  );
};
