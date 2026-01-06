import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createSmsTemplate,
  CreateSMSTemplateDto,
  listProviders,
  Provider,
} from "@haivivi/push-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookSMSTemplates = async () => {
  const { data: providers } = await listProviders({
    query: { limit: 1000, channelType: ["SMS", "MKTSMS"] },
  });
  const createTemplate = async (provider: Provider) => {
    const dto: CreateSMSTemplateDto = {
      type: faker.helpers.arrayElement(["NOTIFICATION", "MARKETING"]),
      projectId: provider.project.id,
      providerId: provider.id,
      name: faker.commerce.productName(),
      providerTemplateId: faker.string.uuid(),
      description: faker.lorem.sentence(),
    };
    await safeCreate(() => createSmsTemplate({ body: dto }));
  };

  await Promise.all(
    providers.map((provider) => limit(() => createTemplate(provider))),
  );
};
