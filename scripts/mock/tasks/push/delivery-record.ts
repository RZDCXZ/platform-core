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
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

// 状态权重配置，确保各种状态都有足够的数据
const statusWeights = [
  { status: "PENDING", weight: 15 },
  { status: "SENDING", weight: 10 },
  { status: "SENT", weight: 25 },
  { status: "DELIVERED", weight: 20 },
  { status: "READ", weight: 15 },
  { status: "FAILED", weight: 10 },
  { status: "REVOKED", weight: 3 },
  { status: "EXPIRED", weight: 2 },
] as const;

// 根据权重选择状态
const getWeightedStatus = () => {
  const totalWeight = statusWeights.reduce((sum, item) => sum + item.weight, 0);
  const random = faker.number.float({ min: 0, max: totalWeight });

  let currentWeight = 0;
  for (const item of statusWeights) {
    currentWeight += item.weight;
    if (random <= currentWeight) {
      return item.status;
    }
  }
  return "PENDING";
};

// 根据状态生成合理的数据
const generateStatusBasedData = (status: string) => {
  const now = new Date();
  const baseData = {
    sendAt: status === "PENDING" ? undefined : faker.date.past({ years: 0.1 }),
    deliveredAt: undefined as Date | undefined,
    readAt: undefined as Date | undefined,
    errorCode: undefined as string | undefined,
    errorMessage: undefined as string | undefined,
    retryCount: 0,
    retryAt: undefined as Date | undefined,
  };

  switch (status) {
    case "PENDING":
      // 待发送，没有任何时间戳
      break;

    case "SENDING":
      // 发送中，有发送时间但没有其他时间戳
      break;

    case "SENT":
      // 已发送，但未投递
      break;

    case "DELIVERED":
      // 已投递，有投递时间
      baseData.deliveredAt = faker.date.between({
        from: baseData.sendAt || faker.date.past({ years: 0.1 }),
        to: now,
      });
      break;

    case "READ":
      // 已读，必须有投递时间和阅读时间
      const sendTime = baseData.sendAt || faker.date.past({ years: 0.1 });
      baseData.deliveredAt = faker.date.between({
        from: sendTime,
        to: now,
      });
      baseData.readAt = faker.date.between({
        from: baseData.deliveredAt,
        to: now,
      });
      break;

    case "FAILED":
      // 失败状态，有错误信息和可能的重试
      baseData.errorCode = faker.internet
        .httpStatusCode({ types: ["clientError", "serverError"] })
        .toString();
      baseData.errorMessage = faker.lorem.sentence();
      baseData.retryCount = faker.number.int({ min: 1, max: 3 });
      if (baseData.retryCount > 0) {
        baseData.retryAt = faker.date.future({ years: 0.01 });
      }
      break;

    case "REVOKED":
    case "EXPIRED":
      // 撤销或过期状态
      break;
  }

  return baseData;
};

export const cookDeliveryRecords = async (count: number = 100) => {
  const { data: messages } = await listMessage({ query: { limit: 1000 } });
  const totalMessages = messages.length;

  if (totalMessages === 0) {
    return;
  }

  await Promise.all(
    Array.from({ length: count }).map((_, index) =>
      limit(async () => {
        const message = messages[index % totalMessages];
        if (!message?.channelConfig.length) {
          return;
        }

        const projectId = message.project.id;
        const channelTypes = message.channelConfig
          .map((config) => config.channelType)
          .filter((type) => ["APPPUSH", "INBOX"].includes(type)); // 只生成APPPUSH和INBOX类型的投递记录
        if (channelTypes.length === 0) {
          return;
        }

        for (const type of channelTypes) {
          // 先尝试找到支持该渠道类型的Provider
          const { data: providers } = await listProviders({
            query: {
              projectId,
              status: "ENABLED", // 只查找启用状态的Provider
              limit: 10,
            },
          });

          // 筛选出真正支持该渠道类型的Provider
          let provider: Provider | undefined = undefined;

          if (type === "APPPUSH") {
            provider = providers.find(
              (p) =>
                p.type === "JIGUANG" &&
                p.channelConfig?.appPush?.enabled === true,
            );
          } else if (type === "INBOX") {
            // INBOX是站内消息，不需要特定的Provider类型
            provider = providers[0];
          }

          if (!provider) {
            continue;
          }

          // 获取收件人列表
          let recipientIds = message.recipient;
          if (!recipientIds || !recipientIds.length) {
            const { data: recipients } = await listRecipients({
              query: { projectId, limit: 1000 },
            });
            recipientIds = recipients.map((recipient) => recipient.id);
          }

          if (recipientIds.length === 0) {
            continue;
          }

          // 每个消息的收件人数量
          const maxRecipients = 2;
          const selectedRecipientIds = recipientIds.slice(0, maxRecipients);

          await Promise.all(
            selectedRecipientIds.map(async (recipientId) => {
              try {
                const { data: recipient } = await getRecipient({
                  path: { searchCriteria: recipientId },
                });
                const status = getWeightedStatus();
                const statusData = generateStatusBasedData(status);

                const dto: CreateDeliveryRecordDto = {
                  status: status,
                  projectId,
                  messageId: message.id,
                  recipientId: recipient.id,
                  providerId: provider.id,
                  userId: recipient.userId,
                  providerMsgId: faker.string.uuid(),
                  errorCode: statusData.errorCode,
                  errorMessage: statusData.errorMessage,
                  sendAt: statusData.sendAt,
                  deliveredAt: statusData.deliveredAt,
                  readAt: statusData.readAt,
                  retryCount: statusData.retryCount,
                  retryAt: statusData.retryAt,
                  jobId: faker.string.uuid(),
                  channelType: type,
                };

                await safeCreate(() => createDeliveryRecord({ body: dto }));
              } catch (error: any) {
                // ignore errors
              }
            }),
          );
        }

        try {
          await collectMessageStatus({ path: { messageId: message.id } });
        } catch (error: any) {
          // ignore errors
        }
      }),
    ),
  );
};
