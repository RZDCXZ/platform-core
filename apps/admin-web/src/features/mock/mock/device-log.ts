import { fakerZH_CN as faker } from "@faker-js/faker";
import { DeviceLog, DeviceLogSource, DeviceLogType } from "@haivivi/pal-sdk-ts";
import { range } from "lodash";

import { getSession, pal } from "src/services";

export const cookDeviceLogs = async (count: number = 1000) => {
  const virtualDevicesResp = await pal.listVirtualDevices({
    _limit: 1000,
  });

  const virtualDevices = virtualDevicesResp.data.filter((item) => item.gearId);

  const session = getSession();

  await Promise.all(
    range(count).map(async () => {
      const random = Math.random();
      const moderationRandom = Math.random();
      const vd = faker.helpers.arrayElement(virtualDevices);
      let deviceLog: DeviceLog;
      if (random <= 0.25) {
        const res = await pal.createDeviceLog({
          body: {
            source: DeviceLogSource.AIOT,
            type: DeviceLogType.AIOT_INPUT_MESSAGE,
            userId: session.user.id,
            userIds: [vd.uid],
            virtualDeviceIds: [vd.id],
            gearIds: [vd.gearId],
            payload: JSON.stringify({
              messageId: faker.string.uuid(),
              text: faker.lorem.sentence(10),
              audioUrl: "https://point-mall-1258660368.cos.ap-shanghai.myqcloud.com/test.mp3",
              emotion: "HAPPY",
              deviceVersion: "ztron/1/374",
              agentVersion: "com.haivivi.pal.agent/347",
              gearId: vd.gearId,
              virtualDeviceId: vd.id,
            }),
          },
        });

        deviceLog = res.data;
      }
      if (random > 0.25 && random < 0.5) {
        const res = await pal.createDeviceLog({
          body: {
            source: DeviceLogSource.AIOT,
            type: DeviceLogType.AITO_OUTPUT_MESSAGE,
            userId: session.user.id,
            userIds: [vd.uid],
            virtualDeviceIds: [vd.id],
            gearIds: [vd.gearId],
            payload: JSON.stringify({
              messageId: faker.string.uuid(),
              text: faker.lorem.sentence(10),
              audioUrl: "https://point-mall-1258660368.cos.ap-shanghai.myqcloud.com/test.mp3",
              emotion: "HAPPY",
              responseToMessageId: faker.string.uuid(),
              agentVersion: "com.haivivi.pal.agent/347",
              gearId: vd.gearId,
              virtualDeviceId: vd.id,
              virtualDeviceSnapshot: vd,
            }),
          },
        });

        deviceLog = res.data;
      }

      if (random >= 0.5 && random < 0.75) {
        const res = await pal.createDeviceLog({
          body: {
            source: DeviceLogSource.AIOT,
            type: DeviceLogType.AITO_INPUT_COMMAND,
            userId: session.user.id,
            userIds: [vd.uid],
            virtualDeviceIds: [vd.id],
            gearIds: [vd.gearId],
            payload: JSON.stringify({
              gearId: vd.gearId,
              virtualDeviceId: vd.id,
              text: faker.lorem.sentence(10),
              deviceVersion: "ztron/1/374",
              agentVersion: "com.haivivi.pal.agent/347",
            }),
          },
        });

        deviceLog = res.data;
      }

      if (random >= 0.75) {
        const res = await pal.createDeviceLog({
          body: {
            source: DeviceLogSource.AIOT,
            type: DeviceLogType.AITO_OUTPUT_COMMAND,
            userId: session.user.id,
            userIds: [vd.uid],
            virtualDeviceIds: [vd.id],
            gearIds: [vd.gearId],
            payload: JSON.stringify({
              gearId: vd.gearId,
              virtualDeviceId: vd.id,
              text: faker.lorem.sentence(10),
              responseToMessageId: faker.string.uuid(),
              agentVersion: "com.haivivi.pal.agent/347",
            }),
          },
        });

        deviceLog = res.data;
      }

      if (deviceLog && moderationRandom < 0.6) {
        await pal.setDeviceLogModeration({
          deviceLogId: deviceLog.id,
          body: {
            moderation: {
              flagged: moderationRandom < 0.3,
            },
          },
        });
      }
    })
  );
};
