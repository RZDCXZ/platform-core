import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createSmsSignature,
  CreateSMSSignatureDto,
  listProviders,
  Provider,
} from "@haivivi/push-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookSMSSignatures = async () => {
  const { data: providers } = await listProviders({
    query: { limit: 1000, channelType: ["SMS", "MKTSMS"] },
  });
  const createSignature = async (provider: Provider) => {
    const dto: CreateSMSSignatureDto = {
      projectId: provider.project.id,
      providerId: provider.id,
      signatureId: faker.string.uuid(),
      name: faker.commerce.productName(),
      description: faker.lorem.sentence(),
    };
    await safeCreate(() => createSmsSignature({ body: dto }));
  };

  await Promise.all(
    providers.map((provider) => limit(() => createSignature(provider))),
  );
};
