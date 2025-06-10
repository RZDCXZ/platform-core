import { listPushProjects } from 'src/features/push/project';

export const cookPushProviders = async (count: number = 20) => {
  const { result: projects } = await listPushProjects({ limit: 1000 });
  const projectIds = projects.map((project) => project.id);
  await Promise.all(
    Array.from({ length: count }).map(async () => {
      // const dto: CreateProviderDto = {
      //   type: faker.helpers.arrayElement(['JIGUANG', 'UMENG', 'HUOSHAN', 'ALI_YUN', 'NODE_MAILER', 'POSTMARK']),
      //   projectId: faker.helpers.arrayElement(projectIds),
      //   name: faker.company.name(),
      //   code: faker.string.uuid(),
      //   auth: {
      //     appKey: faker.string.uuid(),
      //     appSecret: faker.string.uuid(),
      //     masterSecret: faker.string.uuid(),
      //     appId: faker.string.uuid(),
      //     accessKeyId: faker.string.uuid(),
      //     accessKeySecret: faker.string.uuid(),
      //     serverKey: faker.string.uuid(),
      //     certificates: [
      //       {
      //         environment: faker.helpers.arrayElement(['DEVELOPMENT', 'PRODUCTION']),
      //         type: faker.helpers.arrayElement(['APNS', 'FCM']),
      //         content: faker.string.uuid(),
      //         password: faker.string.uuid(),
      //       },
      //     ],
      //     extra: JSON.stringify({
      //       key1: faker.string.uuid(),
      //       key2: faker.string.numeric(5),
      //       key3: faker.date.recent().toISOString(),
      //     }),
      //   },
      //   channelConfig: {
      //     appPush: {
      //       enable: faker.datatype.boolean(),
      //       ios: {
      //         environment: faker.helpers.arrayElement(['DEVELOPMENT', 'PRODUCTION']),
      //         bundleId: faker.internet.domainName(),
      //         apnsCertificate: faker.string.uuid(),
      //         certificatePassword: faker.internet.password(),
      //       },
      //       android: {
      //         packageName: faker.internet.domainWord(),
      //         vendors: {
      //           xiaomi: {
      //             status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE', 'ERROR']),
      //             appName: faker.company.name(),
      //             enabled: faker.datatype.boolean(),
      //             priority: faker.number.int({ min: 1, max: 10 }),
      //             appId: faker.string.uuid(),
      //             appKey: faker.string.uuid(),
      //             appSecret: faker.string.uuid(),
      //             masterSecret: faker.string.uuid(),
      //             settings: JSON.stringify({
      //               key1: faker.string.uuid(),
      //               key2: faker.string.numeric(5),
      //             }),
      //             statusMessage: faker.lorem.sentence(),
      //           },
      //           huawei: {
      //             status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE', 'ERROR']),
      //             appName: faker.company.name(),
      //             enabled: faker.datatype.boolean(),
      //             priority: faker.number.int({ min: 1, max: 10 }),
      //             appId: faker.string.uuid(),
      //             appKey: faker.string.uuid(),
      //             appSecret: faker.string.uuid(),
      //             masterSecret: faker.string.uuid(),
      //             settings: JSON.stringify({
      //               key1: faker.string.uuid(),
      //               key2: faker.string.numeric(5),
      //             }),
      //             statusMessage: faker.lorem.sentence(),
      //           },
      //           oppo: {
      //             status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE', 'ERROR']),
      //             appName: faker.company.name(),
      //             enabled: faker.datatype.boolean(),
      //             priority: faker.number.int({ min: 1, max: 10 }),
      //             appId: faker.string.uuid(),
      //             appKey: faker.string.uuid(),
      //             appSecret: faker.string.uuid(),
      //             masterSecret: faker.string.uuid(),
      //             settings: JSON.stringify({
      //               key1: faker.string.uuid(),
      //               key2: faker.string.numeric(5),
      //             }),
      //             statusMessage: faker.lorem.sentence(),
      //           },
      //           vivo: {
      //             status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE', 'ERROR']),
      //             appName: faker.company.name(),
      //             enabled: faker.datatype.boolean(),
      //             priority: faker.number.int({ min: 1, max: 10 }),
      //             appId: faker.string.uuid(),
      //             appKey: faker.string.uuid(),
      //             appSecret: faker.string.uuid(),
      //             masterSecret: faker.string.uuid(),
      //             settings: JSON.stringify({
      //               key1: faker.string.uuid(),
      //               key2: faker.string.numeric(5),
      //             }),
      //             statusMessage: faker.lorem.sentence(),
      //           },
      //           meizu: {
      //             status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE', 'ERROR']),
      //             appName: faker.company.name(),
      //             enabled: faker.datatype.boolean(),
      //             priority: faker.number.int({ min: 1, max: 10 }),
      //             appId: faker.string.uuid(),
      //             appKey: faker.string.uuid(),
      //             appSecret: faker.string.uuid(),
      //             masterSecret: faker.string.uuid(),
      //             settings: JSON.stringify({
      //               key1: faker.string.uuid(),
      //               key2: faker.string.numeric(5),
      //             }),
      //             statusMessage: faker.lorem.sentence(),
      //           },
      //           honor: {
      //             status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE', 'ERROR']),
      //             appName: faker.company.name(),
      //             enabled: faker.datatype.boolean(),
      //             priority: faker.number.int({ min: 1, max: 10 }),
      //             appId: faker.string.uuid(),
      //             appKey: faker.string.uuid(),
      //             appSecret: faker.string.uuid(),
      //             masterSecret: faker.string.uuid(),
      //             settings: JSON.stringify({
      //               key1: faker.string.uuid(),
      //               key2: faker.string.numeric(5),
      //             }),
      //             statusMessage: faker.lorem.sentence(),
      //           },
      //           fcm: {
      //             enabled: faker.datatype.boolean(),
      //             projectId: faker.string.uuid(),
      //             applicationId: faker.string.uuid(),
      //             apiKey: faker.string.uuid(),
      //             messagingSenderId: faker.string.uuid(),
      //           },
      //         },
      //       },
      //       harmony: {
      //         packageName: faker.internet.domainWord(),
      //       },
      //       strategy: {
      //         defaultPriority: faker.number.int({ min: 1, max: 10 }),
      //         timeToLive: faker.number.int({ min: 1, max: 3600 }),
      //         maxCacheSize: faker.number.int({ min: 1, max: 1000 }),
      //       },
      //     },
      //     sms: {
      //       enabled: faker.datatype.boolean(),
      //       signatures: faker.lorem.sentence(),
      //       limits: {
      //         maxLength: faker.number.int({ min: 1, max: 160 }),
      //         dailyLimit: faker.number.int({ min: 1, max: 1000 }),
      //         rateLimitPerMinute: faker.number.int({ min: 1, max: 60 }),
      //       },
      //       region: faker.location.country(),
      //     },
      //     email: {
      //       enabled: faker.datatype.boolean(),
      //       smtp: {
      //         host: faker.internet.domainName(),
      //         port: faker.number.int({ min: 1, max: 65535 }),
      //         secure: faker.datatype.boolean(),
      //         username: faker.internet.userName(),
      //         password: faker.internet.password(),
      //       },
      //       sender: {
      //         email: faker.internet.email(),
      //         name: faker.company.name(),
      //       },
      //       templates: JSON.stringify({
      //         welcome: faker.lorem.sentence(),
      //         confirmation: faker.lorem.sentence(),
      //         resetPassword: faker.lorem.sentence(),
      //         notification: faker.lorem.sentence(),
      //       }),
      //       limits: {
      //         maxAttachmentSize: faker.number.int({ min: 1, max: 1024 }),
      //         dailyLimit: faker.number.int({ min: 1, max: 1000 }),
      //         maxRecipients: faker.number.int({ min: 1, max: 100 }),
      //       },
      //     },
      //     inbox: {
      //       enabled: faker.datatype.boolean(),
      //       defaultIcon: faker.image.avatar(),
      //       defaultAction: faker.internet.url(),
      //       maxRetention: faker.number.int({ min: 1, max: 365 }),
      //       badgeEnabled: faker.datatype.boolean(),
      //     },
      //   },
      //   extras: JSON.stringify({
      //     key1: faker.string.uuid(),
      //     key2: faker.string.numeric(5),
      //     key3: faker.date.recent().toISOString(),
      //   }),
      //   contact: {
      //     name: faker.company.name(),
      //     phone: faker.phone.number(),
      //     email: faker.internet.email(),
      //     website: faker.internet.url(),
      //     notes: faker.lorem.paragraph(),
      //   },
      //   quotas: {
      //     appPush: {
      //       reset: faker.helpers.arrayElement(['DAILY', 'MONTHLY', 'NEVER']),
      //       limit: faker.number.int({ min: 1, max: 10000 }),
      //       used: faker.number.int({ min: 0, max: 10000 }),
      //     },
      //     sms: {
      //       reset: faker.helpers.arrayElement(['DAILY', 'MONTHLY', 'NEVER']),
      //       limit: faker.number.int({ min: 1, max: 10000 }),
      //       used: faker.number.int({ min: 0, max: 10000 }),
      //     },
      //     email: {
      //       reset: faker.helpers.arrayElement(['DAILY', 'MONTHLY', 'NEVER']),
      //       limit: faker.number.int({ min: 1, max: 10000 }),
      //       used: faker.number.int({ min: 0, max: 10000 }),
      //     },
      //     inbox: {
      //       reset: faker.helpers.arrayElement(['DAILY', 'MONTHLY', 'NEVER']),
      //       limit: faker.number.int({ min: 1, max: 10000 }),
      //       used: faker.number.int({ min: 0, max: 10000 }),
      //     },
      //   },
      // };
      // await createProvider(dto);
    })
  );
};
