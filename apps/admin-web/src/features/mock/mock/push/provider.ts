import { fakerZH_CN as faker } from '@faker-js/faker';

import { listPushProjects } from 'src/features/push/project';
import { createProvider, CreateProviderDto, ProviderType, ResetPeriod } from 'src/features/push/provider';

const generateChannelConfigAndExtras = (type: string) => {
  if (type === 'NODEMAILER' || type === 'POSTMARK') {
    return {
      channelConfig: {},
      extras: '{}',
    };
  } else {
    const smsEnabled = faker.datatype.boolean();
    const smarketSmsEnabled = faker.datatype.boolean();

    const channelConfig: any = {};
    const extras: any = {};

    if (smsEnabled) {
      channelConfig.sms = {
        reset: faker.helpers.arrayElement(['DAY', 'MONTH', 'NEVER']) as ResetPeriod,
        signatures: Array.from({ length: 2 }, () => faker.string.sample()),
        enabled: smsEnabled,
        limit: faker.number.int({ min: 1, max: 10000 }),
        used: faker.number.int({ min: 1, max: 10000 }),
      };

      extras.sms = {
        SMS_ACCOUNT: faker.lorem.word(),
        ACCESS_KEY_ID: faker.string.uuid(),
        SECRET_KEY: faker.lorem.words(5),
        ENCRYPTION_CONFIG_NAME: `ENC_CFG_${faker.string.alphanumeric(8).toUpperCase()}`,
        ENCRYPTION_METHOD: faker.helpers.arrayElement(['AES256', 'RSA2048']),
        ENCRYPTION_KEY: faker.lorem.words(5),
        ENCRYPTION_SALT: faker.string.alphanumeric({ length: 16 }),
      };
    }

    if (smarketSmsEnabled) {
      channelConfig.marketSms = {
        reset: faker.helpers.arrayElement(['DAY', 'MONTH', 'NEVER']) as ResetPeriod,
        signatures: Array.from({ length: 3 }, () => faker.string.sample()),
        enabled: smarketSmsEnabled,
        limit: faker.number.int({ min: 1, max: 10000 }),
        used: faker.number.int({ min: 1, max: 10000 }),
      };

      extras.marketSms = {
        SMS_ACCOUNT: faker.lorem.word(),
        ACCESS_KEY_ID: faker.string.uuid(),
        SECRET_KEY: faker.lorem.words(5),
        ENCRYPTION_CONFIG_NAME: `ENC_CFG_${faker.string.alphanumeric(8).toUpperCase()}`,
        ENCRYPTION_METHOD: faker.helpers.arrayElement(['AES256', 'RSA2048']),
        ENCRYPTION_KEY: faker.lorem.words(5),
        ENCRYPTION_SALT: faker.string.alphanumeric({ length: 16 }),
      };
    }

    return {
      channelConfig,
      extras: JSON.stringify(extras),
    };
  }
};
export const cookPushProviders = async (count: number = 20) => {
  const { result: projects } = await listPushProjects({ limit: 1000 });
  const projectIds = projects.map((project) => project.id);
  await Promise.all(
    Array.from({ length: count }).map(async () => {
      const type = faker.helpers.arrayElement(['HUOSHANYUN', 'ALIYUN']) as ProviderType;
      const dto: CreateProviderDto = {
        type,
        status: faker.helpers.arrayElement(['ENABLED', 'DISABLED', 'ERROR']),
        projectId: faker.helpers.arrayElement(projectIds),
        name: faker.company.name(),
        code: faker.string.uuid(),
        ...generateChannelConfigAndExtras(type),
        contact: {
          name: faker.person.fullName(),
          phone: faker.phone.number(),
          email: faker.internet.email(),
          website: faker.internet.url(),
          notes: faker.lorem.sentence(),
        },
      };
      await createProvider(dto);
    })
  );
};
