import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createDevice,
  CreateDeviceDto,
  listProviders,
  listRecipients,
} from "@haivivi/push-sdk-ts-fetch";
import { lodash } from "@repo/ts-utils/lodash";
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookPushDevices = async (count: number = 30) => {
  lodash.times(count).map(async (num) => {
    const { data: provider } = await listProviders({
      query: { limit: 1, offset: num },
    });
    if (!provider.length) return;
    const { data: recipients } = await listRecipients({
      path: { projectId: provider[0]?.project.id },
    });

    if (!recipients.length) {
      return;
    }
    lodash.times(recipients.length).map((num) => limit(async () => {
      const dto: CreateDeviceDto = {
        userId: recipients[num]!.userId,
        projectKey: provider[0]!.project.key,
        providerKey: provider[0]!.key,
        deviceToken: faker.string.alpha(5),
        platform: faker.helpers.arrayElement(["iOS", "Android", "HarmonyOS"]),
        deviceModel: faker.string.alphanumeric(9).toUpperCase(),
        lastActiveTime: faker.date.soon(),
      };
      await createDevice({ body: dto });
    }));
  });
};
