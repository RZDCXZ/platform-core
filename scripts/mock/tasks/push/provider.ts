import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createProvider,
  CreateProviderDto,
  listProject,
  ProviderType,
} from "@haivivi/push-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

const generateChannelConfigAndExtras = (type: string) => {
  const smsEnabled = faker.datatype.boolean();
  const marketSmsEnabled = faker.datatype.boolean();
  const emailEnabled = faker.datatype.boolean();
  const marketEmailEnabled = faker.datatype.boolean();
  const appPushEnabled = type === "JIGUANG";

  const channelConfig: any = {};
  const extras: any = {};

  // 公共基础配置生成
  const baseChannelConfig = (enabled: boolean) => ({
    enabled,
  });

  // SMS 类型签名数量
  const smsSignatures = (length: number) =>
    Array.from({ length }, () => faker.string.sample());

  // ALIYUN SMS 配置
  const aliSmsExtras = () => ({
    ACCESS_KEY_ID: faker.string.uuid(),
    SECRET_KEY: faker.lorem.words(5),
  });

  // HUOSHANYUN SMS 配置
  const huoShanSmsExtras = () => ({
    SMS_ACCOUNT: faker.lorem.word(),
    ACCESS_KEY_ID: faker.string.uuid(),
    SECRET_KEY: faker.lorem.words(5),
    ENCRYPTION_CONFIG_NAME: `ENC_CFG_${faker.string.alphanumeric(8).toUpperCase()}`,
    ENCRYPTION_METHOD: faker.helpers.arrayElement(["AES256", "RSA2048"]),
    ENCRYPTION_KEY: faker.lorem.words(5),
    ENCRYPTION_SALT: faker.string.alphanumeric({ length: 16 }),
  });

  // Email  配置
  const nodeMailerExtras = () => ({
    SERVER_HOST: faker.internet.ipv4(),
    SERVER_PORT: faker.number.int({ min: 1000, max: 65535 }).toString(),
    ENABLE_ENCRYPTION: faker.datatype.boolean(),
    ENABLE_AUTH: faker.datatype.boolean(),
    USERNAME: faker.internet.username(),
    PASSWORD: faker.internet.password(),
  });

  // Postmark 配置
  const postmarkExtras = () => ({
    API_TOKEN: faker.string.alphanumeric({ length: 32, casing: "mixed" }),
  });
  // 极光配置
  const jiguangExtras = () => ({
    APP_KEY: faker.lorem.words(5),
    MASTER_SECRET: faker.lorem.words(5),
    TIMETOLIVE: 86400,
  });

  // 定义映射关系
  const channelMapping: Record<
    string,
    {
      config: () => any;
      extra?: () => any;
      supportedProviders?: ProviderType[];
    }
  > = {
    sms: {
      config: () => ({
        ...baseChannelConfig(smsEnabled),
        signatures: smsSignatures(2),
      }),
      extra: type === "ALIYUN" ? aliSmsExtras : huoShanSmsExtras,
      supportedProviders: ["ALIYUN", "HUOSHANYUN"],
    },
    marketSms: {
      config: () => ({
        ...baseChannelConfig(marketSmsEnabled),
        signatures: smsSignatures(3),
      }),
      extra: type === "ALIYUN" ? aliSmsExtras : huoShanSmsExtras,
      supportedProviders: ["ALIYUN", "HUOSHANYUN"],
    },
    email: {
      config: () => ({
        ...baseChannelConfig(emailEnabled),
        outbox: faker.internet.email(),
      }),
      extra: type === "NODEMAILER" ? nodeMailerExtras : postmarkExtras,
      supportedProviders: ["NODEMAILER", "POSTMARK"],
    },
    marketEmail: {
      config: () => ({
        ...baseChannelConfig(marketEmailEnabled),
        outbox: faker.internet.email(),
      }),
      extra: type === "NODEMAILER" ? nodeMailerExtras : postmarkExtras,
      supportedProviders: ["NODEMAILER", "POSTMARK"],
    },
    appPush: {
      config: () => ({
        ...baseChannelConfig(appPushEnabled),
      }),
      extra: type === "JIGUANG" ? jiguangExtras : undefined,
      supportedProviders: ["JIGUANG"],
    },
  };

  // 动态构建配置
  ["sms", "marketSms", "email", "marketEmail", "appPush"].forEach((channel) => {
    const flagMap = {
      sms: smsEnabled,
      marketSms: marketSmsEnabled,
      email: emailEnabled,
      marketEmail: marketEmailEnabled,
      appPush: appPushEnabled,
    };
    // @ts-ignore
    const isActive = flagMap[channel];
    const supportedProviders = channelMapping[channel]?.supportedProviders;

    if (
      isActive &&
      (!supportedProviders || supportedProviders.includes(type as ProviderType))
    ) {
      channelConfig[channel] = channelMapping[channel]?.config();
      extras[channel] = channelMapping[channel]?.extra?.();
    }
  });

  return {
    channelConfig,
    extras: JSON.stringify(extras),
  };
};
export const cookPushProviders = async (count: number = 100) => {
  const { data: projects } = await listProject({
    query: { limit: 1000 },
  });
  const projectIds = projects.map((project) => project.id);
  // 确保每个项目都有JIGUANG类型的provider（支持APPPUSH）
  const ensureJiguangProviders = projectIds.map((projectId) =>
    limit(async () => {
      const dto: CreateProviderDto = {
        type: "JIGUANG",
        status: "ENABLED", // 确保启用状态
        projectId,
        name: `${faker.company.name()} JIGUANG`,
        key: faker.string.uuid(),
        ...generateChannelConfigAndExtras("JIGUANG"),
        contact: {
          name: faker.person.fullName(),
          phone: faker.phone.number(),
          email: faker.internet.email(),
          website: faker.internet.url(),
          notes: faker.lorem.sentence(),
        },
      };
      await safeCreate(() => createProvider({ body: dto }));
    }),
  );

  // 生成其余的随机provider
  const remainingCount = Math.max(0, count - projectIds.length);
  const randomProviders = Array.from({ length: remainingCount }).map(() =>
    limit(async () => {
      const type = faker.helpers.arrayElement([
        "HUOSHANYUN",
        "ALIYUN",
        "NODEMAILER",
        "POSTMARK",
        "JIGUANG",
      ]) as ProviderType;
      const dto: CreateProviderDto = {
        type,
        status: faker.helpers.arrayElement(["ENABLED", "DISABLED", "ERROR"]),
        projectId: faker.helpers.arrayElement(projectIds),
        name: faker.company.name(),
        key: faker.string.uuid(),
        ...generateChannelConfigAndExtras(type),
        contact: {
          name: faker.person.fullName(),
          phone: faker.phone.number(),
          email: faker.internet.email(),
          website: faker.internet.url(),
          notes: faker.lorem.sentence(),
        },
      };
      await safeCreate(() => createProvider({ body: dto }));
    }),
  );

  await Promise.all([...ensureJiguangProviders, ...randomProviders]);
};
