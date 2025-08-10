import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  collectMessageStatus,
  createDeliveryRecord,
  CreateDeliveryRecordDto,
  getRecipient,
  listMessage,
  listProviders,
  listRecipients,
  Provider,
} from "@haivivi/push-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

export const cookDeliveryRecords = async (count: number = 50) => {
  const totalMessages = Number(
    (await listMessage({ query: { limit: 1000 } })).response.headers.get(
      "x-total-count",
    ),
  );

  (await Promise.all(Array.from({ length: count }))).map((_, index) => limit(async () => {
    let projectId: string | undefined = undefined;

    const { data: messages } = await listMessage({
      query: {
        limit: 1,
        offset: index % totalMessages,
      },
    });
    const message = messages[0];
    if (!message?.channelConfig.length) return;
    if (message.project.id !== projectId) {
      projectId = message.project.id;
    }
    const channelTypes = message.channelConfig.map(
      (config) => config.channelType,
    );
    for (const type of channelTypes) {
      let provider: Provider | undefined = undefined;
      const { data: providers } = await listProviders({
        query: {
          projectId,
          channelType: [type],
          limit: 1,
        },
      });
      if (providers.length) {
        provider = providers[0];
      } else break;
      if (!provider) return;
      let recipientIds = message.recipient;
      if (!recipientIds || !recipientIds.length) {
        const { data: recipients } = await listRecipients({
          query: { projectId, limit: 1000 },
        });
        recipientIds = recipients.map((recipient) => recipient.id);
      }
      await Promise.all(
        Array.from({ length: recipientIds.length }).map(async (_, index) => {
          const { data: recipient } = await getRecipient({
            path: { searchCriteria: recipientIds[index]! },
          });
          const dto: CreateDeliveryRecordDto = {
            status: faker.helpers.arrayElement([
              "SENT",
              "PENDING",
              "SENDING",
              "DELIVERED",
              "READ",
              "FAILED",
              "REVOKED",
              "EXPIRED",
            ]),
            projectId,
            messageId: message.id,
            recipientId: recipient.id,
            providerId: provider.id,
            userId: recipient.userId,
            providerMsgId: faker.string.uuid(),
            errorCode: faker.internet
              .httpStatusCode({ types: ["clientError", "serverError"] })
              .toString(),
            errorMessage: faker.lorem.sentence(),
            sendAt: new Date(),
            deliveredAt: faker.date.soon(),
            readAt: faker.date.soon(),
            retryCount: faker.number.int({ min: 0, max: 5 }),
            retryAt: faker.date.soon(),
            jobId: faker.string.uuid(),
            channelType: message.channelConfig[0]!.channelType,
          };
          await createDeliveryRecord({ body: dto });
        }),
      );
    }
    await collectMessageStatus({ path: { messageId: message.id } });
  }));
};
