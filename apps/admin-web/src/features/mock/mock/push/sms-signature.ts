import { fakerZH_CN as faker } from "@faker-js/faker";

import { listProviders } from "src/features/push/provider";
import { createSMSSignature, CreateSMSSignatureDto } from "src/features/push/sms-signature";

export const cookSMSSignatures = async () => {
  const { result: providers } = await listProviders({ limit: 1000, channelType: ["SMS", "MKTSMS"] });
  const createSignature = async (provider) => {
    const dto: CreateSMSSignatureDto = {
      projectId: provider.project.id,
      providerId: provider.id,
      signatureId: faker.string.uuid(),
      name: faker.commerce.productName(),
      description: faker.lorem.sentence(),
    };
    await createSMSSignature(dto);
  };

  await Promise.all(providers.map(createSignature));
};
