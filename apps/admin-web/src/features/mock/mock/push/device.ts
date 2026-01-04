import { fakerZH_CN as faker } from "@faker-js/faker";
import { times } from "lodash";

import { CreateDeviceDto, createPushDevice } from "src/features/push/device";
import { listProviders } from "src/features/push/provider";
import { listRecipients } from "src/features/push/recipient";

export const cookPushDevices = async (count: number = 30) => {
  times(count).map(async (num) => {
    const { result: provider } = await listProviders({ limit: 1, offset: num });
    if (!provider.length) return;
    const { result: recipients } = await listRecipients({ projectId: provider[0].project.id });

    if (!recipients.length) {
      return;
    }
    times(recipients.length).map(async (num) => {
      const dto: CreateDeviceDto = {
        userId: recipients[num].userId,
        projectKey: provider[0].project.key,
        providerKey: provider[0].key,
        deviceToken: faker.string.alpha(5),
        platform: faker.helpers.arrayElement(["iOS", "Android", "HarmonyOS"]),
        deviceModel: faker.string.alphanumeric(9).toUpperCase(),
        lastActiveTime: faker.date.soon(),
      };
      await createPushDevice(dto);
    });
  });
};
