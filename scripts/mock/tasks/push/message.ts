import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createMessage,
  CreateMessageDto,
  deleteMessage,
  recallMessage,
  listProviders,
} from "@haivivi/push-sdk-ts-fetch";
import { listCharacters, listChatTopics } from "@haivivi/pal-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
import { safeCreate } from "../../utils/safe-create";

const limit = pLimit(settings.concurrency);

// 中文标签
const CHINESE_TAGS = [
  "通知",
  "营销",
  "系统",
  "活动",
  "提醒",
  "新闻",
  "公告",
  "促销",
  "服务",
  "更新",
];

// 正常长度的标题
const NORMAL_TITLES = [
  "系统维护通知",
  "新功能上线提醒",
  "每日签到奖励",
  "会员积分到账",
  "订单状态更新",
  "活动开始通知",
  "安全登录提醒",
  "账户余额变动",
  "优惠券到期提醒",
  "消息推送测试",
];

// 超长标题
const LONG_TITLES = [
  "【重要通知】关于平台系统升级维护期间可能出现的服务中断、功能异常、数据同步延迟等问题的详细说明及用户应对措施指导",
  "尊敬的用户您好，为了给您提供更优质的服务体验，我们将在本周末进行重大系统升级，届时可能会影响部分功能的正常使用，请您提前做好相关准备工作",
  "【限时活动】超级会员专享福利大放送！充值送豪礼、签到得积分、邀请好友享返现、每日任务赢大奖，更多惊喜等您来发现，机会有限先到先得！",
  "紧急安全提醒：我们检测到您的账户在异地登录，为了保护您的账户安全，已自动启用安全保护模式，请及时检查账户信息并修改密码以确保账户安全",
  "亲爱的用户，感谢您一直以来对我们产品的支持和信任，为了更好地服务用户，我们即将推出全新版本，包含界面优化、功能增强、性能提升等多项改进",
];

export const cookPushMessages = async (count: number = 100) => {
  const { data: providers } = await listProviders({
    query: { limit: 1000 },
  });

  // 获取角色和聊天主题用于数字内容
  const charactersResp = await listCharacters({ query: { _limit: 100 } });
  const characters = charactersResp.data;
  const chatTopicsResp = await listChatTopics({ query: { _limit: 100 } });
  const chatTopics = chatTopicsResp.data;

  // 收集需要删除的消息ID
  const messagesToDelete: string[] = [];
  // 收集需要撤回的消息ID
  const messagesToRecall: string[] = [];

  // 定义每种状态的条数
  const statusCounts = {
    DRAFT: Math.floor(count * 0.35), // 35% 草稿
    PENDING: Math.floor(count * 0.35), // 35% 待发送
    DELETED: Math.floor(count * 0.15), // 15% 删除
    REVOKED: Math.floor(count * 0.15), // 15% 撤回
  };

  const createMessageForStatus = async (status: string, provider: any) => {
    if (!provider?.project?.id || !provider?.channelConfig) {
      return [];
    }

    const projectId = provider.project.id;
    const results = [];

    // 为每种渠道类型生成一条消息
    const channelTypes = ["APPPUSH", "INBOX"];

    for (const channelType of channelTypes) {
      // 对于APPPUSH，检查provider是否支持
      if (
        channelType === "APPPUSH" &&
        !provider.channelConfig.appPush?.enabled
      ) {
        continue;
      }

      // 生成渠道配置
      let channelConfig: CreateMessageDto["channelConfig"];

      if (channelType === "APPPUSH") {
        channelConfig = [
          {
            channelType: "APPPUSH",
            language: "zh",
            title: faker.helpers.arrayElement([
              ...NORMAL_TITLES,
              ...LONG_TITLES,
            ]),
            content: faker.lorem.paragraph(),
            badge: faker.number.int({ min: 1, max: 99 }),
            action: faker.helpers.arrayElement(["url", "internal"]),
            actionContent: faker.internet.url(),
          },
        ];
      } else {
        channelConfig = [
          {
            channelType: "INBOX",
            language: "zh",
            title: faker.helpers.arrayElement([
              ...NORMAL_TITLES,
              ...LONG_TITLES,
            ]),
            content: faker.lorem.paragraph(),
            html: `<div><strong>${faker.lorem.sentence()}</strong><br><em>${faker.lorem.paragraph()}</em></div>`,
            markdown: `# ${faker.lorem.words(3)}\n\n**${faker.lorem.sentence()}**\n\n${faker.lorem.paragraphs(2, "\n\n")}\n\n- ${faker.lorem.sentence()}\n- ${faker.lorem.sentence()}\n- ${faker.lorem.sentence()}`,
            action: faker.helpers.arrayElement(["url", "internal"]),
            actionContent: faker.internet.url(),
          },
        ];
      }

      // 根据目标状态设置参数
      let publish = true;
      let messageScheduledAt = faker.date.soon({ days: 30 });
      let messageExpiresAt = faker.date.soon({
        days: 30,
        refDate: messageScheduledAt,
      });

      switch (status) {
        case "DRAFT":
          publish = false;
          break;
        case "PENDING":
          publish = true;
          break;
        case "DELETED":
          // 先创建为DRAFT，稍后删除
          publish = false;
          break;
        case "REVOKED":
          // 先创建为PENDING，稍后撤回
          publish = true;
          break;
        default:
          publish = true;
          break;
      }

      // 生成标题（30% 概率使用超长标题）
      const title = faker.datatype.boolean(0.3)
        ? faker.helpers.arrayElement(LONG_TITLES)
        : faker.helpers.arrayElement(NORMAL_TITLES);

      // 为所有消息（应用内消息和推送通知）添加数字内容
      const digitalContents: Array<{
        type: "CHARACTOR" | "CHAT_TOPIC";
        resource: string;
      }> = [];

      // 确保有可用的角色或聊天主题数据
      if (characters.length > 0 || chatTopics.length > 0) {
        const digitalContentCount = faker.number.int({ min: 2, max: 5 });
        for (let i = 0; i < digitalContentCount; i++) {
          const isCharacter = faker.datatype.boolean(0.5);
          if (isCharacter && characters.length > 0) {
            const character = faker.helpers.arrayElement(characters);
            digitalContents.push({
              type: "CHARACTOR",
              resource: character.id,
            });
          } else if (chatTopics.length > 0) {
            const chatTopic = faker.helpers.arrayElement(chatTopics);
            digitalContents.push({
              type: "CHAT_TOPIC",
              resource: chatTopic.id,
            });
          }
        }
      }

      const dto: CreateMessageDto = {
        projectId,
        title,
        tags: faker.helpers.arrayElements(CHINESE_TAGS, { min: 1, max: 3 }),
        channelConfig,
        scheduledAt: messageScheduledAt,
        expiresAt: messageExpiresAt,
        publish,
        recipient: [], // 空数组表示全体用户
        ...(digitalContents.length > 0 && { digitalContents }),
      };

      try {
        const result = await safeCreate(() => createMessage({ body: dto }));
        if (!result) continue;

        // 如果目标状态是DELETED，记录消息ID用于后续删除
        if (status === "DELETED") {
          messagesToDelete.push(result.data.id!);
        }

        // 如果目标状态是REVOKED，记录消息ID用于后续撤回
        if (status === "REVOKED") {
          messagesToRecall.push(result.data.id!);
        }

        results.push(result.data);
      } catch (error: any) {
        if (error.status === 400) {
          // 忽略400错误，继续处理下一条
          continue;
        }
        throw error; // 其他错误继续抛出
      }
    }

    return results;
  };

  const createdMessages = [];

  // 为每种状态生成指定数量的消息
  for (const [status, statusCount] of Object.entries(statusCounts)) {
    const statusMessages = await Promise.all(
      Array.from({ length: statusCount }).map((_, index) =>
        limit(async () => {
          const provider = providers[index % providers.length];
          return await createMessageForStatus(status, provider);
        }),
      ),
    );
    createdMessages.push(...statusMessages.flat());
  }

  // 处理需要删除的消息
  if (messagesToDelete.length > 0) {
    await Promise.all(
      messagesToDelete.map((messageId) =>
        limit(async () => {
          try {
            await deleteMessage({
              path: { messageId },
              body: {},
            });
          } catch (error: any) {
            // ignore
          }
        }),
      ),
    );
  }

  // 处理需要撤回的消息
  if (messagesToRecall.length > 0) {
    await Promise.all(
      messagesToRecall.map((messageId) =>
        limit(async () => {
          try {
            await recallMessage({
              path: { messageId },
            });
          } catch (error: any) {
            // ignore
          }
        }),
      ),
    );
  }
};
