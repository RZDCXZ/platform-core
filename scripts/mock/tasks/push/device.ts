import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createDevice,
  CreateDeviceDto,
  listProviders,
  listRecipients,
} from "@haivivi/push-sdk-ts-fetch";
import { times } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookPushDevices = async (count: number = 100) => {
  times(count).map(async (num) => {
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
    times(recipients.length).map((num) =>
      limit(async () => {
        const dto: CreateDeviceDto = {
          userId: recipients[num]!.userId,
          projectKey: provider[0]!.project.key,
          providerKey: provider[0]!.key,
          deviceToken: faker.string.alpha(5),
          devicePlatform: faker.helpers.arrayElement([
            "iOS",
            "Android",
            "HarmonyOS",
          ]),
          deviceModel: faker.string.alphanumeric(9).toUpperCase(),
          appBundleId: faker.internet.domainWord(),
          lastActiveTime: faker.date.soon(),
        };
        await safeCreate(() => createDevice({ body: dto }));
      }),
    );
  });
};
