import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createDeviceLog,
  DeviceLog,
  listVirtualDevices,
  setDeviceLogModeration,
} from "@haivivi/pal-sdk-ts-fetch";

import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
import { getUsersWithToken } from "../index";
const limit = pLimit(settings.concurrency);

export const cookDeviceLogs = async (count: number = 500) => {
  const virtualDevicesResp = await listVirtualDevices({
    query: { _limit: 1000 },
  });

  const virtualDevices = virtualDevicesResp.data.filter((item) => item.gearId);
  const users = await getUsersWithToken();

  await Promise.all(
    range(count).map(() =>
      limit(async () => {
        const random = Math.random();
        const user = faker.helpers.arrayElement(users);
        const moderationRandom = Math.random();
        const vd = faker.helpers.arrayElement(virtualDevices);
        let deviceLog: DeviceLog | null = null;
        if (random <= 0.25) {
          const res = await safeCreate(() =>
            createDeviceLog({
              body: {
                source: "AIOT",
                type: "AIOT_INPUT_MESSAGE",
                userId: user.id,
                userIds: [vd.uid],
                virtualDeviceIds: [vd.id],
                ...(vd.gearId && { gearIds: [vd.gearId] }),
                payload: JSON.stringify({
                  messageId: faker.string.uuid(),
                  text: faker.lorem.sentence(10),
                  audioUrl:
                    "https://point-mall-1258660368.cos.ap-shanghai.myqcloud.com/test.mp3",
                  emotion: "HAPPY",
                  deviceVersion: "ztron/1/374",
                  agentVersion: "com.haivivi.pal.agent/347",
                  gearId: vd.gearId,
                  virtualDeviceId: vd.id,
                }),
              },
            }),
          );

          deviceLog = res?.data ?? null;
        }
        if (random > 0.25 && random < 0.5) {
          const res = await safeCreate(() =>
            createDeviceLog({
              body: {
                source: "AIOT",
                type: "AITO_OUTPUT_MESSAGE",
                userId: user.id,
                userIds: [vd.uid],
                virtualDeviceIds: [vd.id],
                ...(vd.gearId && { gearIds: [vd.gearId] }),
                payload: JSON.stringify({
                  messageId: faker.string.uuid(),
                  text: faker.lorem.sentence(10),
                  audioUrl:
                    "https://point-mall-1258660368.cos.ap-shanghai.myqcloud.com/test.mp3",
                  emotion: "HAPPY",
                  responseToMessageId: faker.string.uuid(),
                  agentVersion: "com.haivivi.pal.agent/347",
                  gearId: vd.gearId,
                  virtualDeviceId: vd.id,
                  virtualDeviceSnapshot: vd,
                }),
              },
            }),
          );

          deviceLog = res?.data ?? null;
        }

        if (random >= 0.5 && random < 0.75) {
          const res = await safeCreate(() =>
            createDeviceLog({
              body: {
                source: "AIOT",
                type: "AITO_INPUT_COMMAND",
                userId: user.id,
                userIds: [vd.uid],
                virtualDeviceIds: [vd.id],
                ...(vd.gearId && { gearIds: [vd.gearId] }),
                payload: JSON.stringify({
                  gearId: vd.gearId,
                  virtualDeviceId: vd.id,
                  text: faker.lorem.sentence(10),
                  deviceVersion: "ztron/1/374",
                  agentVersion: "com.haivivi.pal.agent/347",
                }),
              },
            }),
          );
          deviceLog = res?.data ?? null;
        }

        if (random >= 0.75) {
          const res = await safeCreate(() =>
            createDeviceLog({
              body: {
                source: "AIOT",
                type: "AITO_OUTPUT_COMMAND",
                userId: user.id,
                userIds: [vd.uid],
                virtualDeviceIds: [vd.id],
                ...(vd.gearId && { gearIds: [vd.gearId] }),
                payload: JSON.stringify({
                  gearId: vd.gearId,
                  virtualDeviceId: vd.id,
                  text: faker.lorem.sentence(10),
                  responseToMessageId: faker.string.uuid(),
                  agentVersion: "com.haivivi.pal.agent/347",
                }),
              },
            }),
          );
          deviceLog = res?.data ?? null;
        }

        if (deviceLog && moderationRandom < 0.6) {
          await setDeviceLogModeration({
            path: { deviceLogId: deviceLog.id },
            body: {
              moderation: {
                flagged: moderationRandom < 0.3,
              },
            },
          });
        }
      }),
    ),
  );
};
