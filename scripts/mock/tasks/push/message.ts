import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createMessage,
  CreateMessageDto,
  listProviders,
  listRecipients,
  listSmsSignatures,
  listSmsTemplates,
} from "@haivivi/push-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookPushMessages = async (count: number = 50) => {
  const totalProviders = Number(
    (
      await listProviders({
        query: { limit: 1000 },
      })
    ).response.headers.get("x-total-count"),
  );
  await Promise.all(
    Array.from({ length: count }).map((_, index) => limit(async () => {
      const { data: providers } = await listProviders({
        query: { limit: 1, offset: index % totalProviders },
      });
      const provider = providers[0];
      if (
        !provider?.channelConfig ||
        Object.keys(provider.channelConfig).length === 0
      ) {
        return;
      }
      const projectId = provider.project.id;
      const { data: templates } = await listSmsTemplates({
        path: { providerId: provider.id },
      });
      const { data: recipients } = await listRecipients({
        query: { limit: 1000, projectId },
      });
      const { data: signatures } = await listSmsSignatures({
        query: { providerId: provider.id },
      });
      const recipientIds = recipients.map((recipient) => recipient.id);
      const scheduledAt = faker.date.soon();
      const baseChannelConfig = [];

      for (const key of Object.keys(provider.channelConfig)) {
        if (key === "sms" && templates.length) {
          baseChannelConfig.push({
            channelType: "SMS",
            language: faker.helpers.arrayElement([
              "zh",
              "en",
              "ja",
              "ko",
              "es",
            ]),
            smsTemplateId: templates[0]?.id,
            signatureId: signatures[0]?.id,
          });
        } else if (key === "marketSms" && templates.length) {
          baseChannelConfig.push({
            channelType: "MKTSMS",
            language: faker.helpers.arrayElement([
              "zh",
              "en",
              "ja",
              "ko",
              "es",
            ]),
            smsTemplateId: templates[0]?.id,
            signatureId: signatures[0]?.id,
          });
        } else if (key === "email") {
          baseChannelConfig.push({
            title: faker.lorem.sentence(),
            channelType: "EMAIL",
            language: faker.helpers.arrayElement([
              "zh",
              "en",
              "ja",
              "ko",
              "es",
            ]),
            emailType: "NODEMAILER",
            content: faker.lorem.paragraph(),
          });
        } else if (key === "marketEmail") {
          baseChannelConfig.push({
            title: faker.lorem.sentence(),
            channelType: "MKTEMAIL",
            language: faker.helpers.arrayElement([
              "zh",
              "en",
              "ja",
              "ko",
              "es",
            ]),
            emailType: "POSTMARK",
            content: faker.lorem.paragraph(),
          });
        }
      }
      if (baseChannelConfig.length === 0) return; //如果提供商没有配置则跳过
      const channelConfig = faker.helpers.arrayElements(baseChannelConfig, {
        min: 1,
        max: baseChannelConfig.length,
      }) as CreateMessageDto["channelConfig"];
      const dto: CreateMessageDto = {
        projectId,
        title: faker.commerce.productName(),
        tags: faker.helpers.arrayElements(["tag1", "tag2", "tag3"]),
        channelConfig,
        scheduledAt,
        expiresAt: faker.date.soon({ days: 10, refDate: scheduledAt }),
        publish: false,
        recipient: faker.helpers.arrayElements(recipientIds, {
          min: 0,
          max: recipientIds.length,
        }),
      };

      await createMessage({ body: dto });
    })),
  );
};
