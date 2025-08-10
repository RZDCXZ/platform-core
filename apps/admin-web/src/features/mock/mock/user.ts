import { fakerZH_CN as faker } from '@faker-js/faker';
import { CreateUserDto, RegisterUserByUsernameDto, UpdateUserDto } from '@haivivi/auth-sdk-ts';
import { range } from 'lodash';

import { BUBBLEPAL_NS, CORP_NS, ROLES } from 'src/config';
import { district } from 'src/features/mock';
import { auth } from 'src/services';

const districts = [
  ...Object.keys(district.province_list),
  ...Object.keys(district.city_list),
  ...Object.keys(district.county_list),
];

export const cookUsers = async (count = 30) => {
  await Promise.all(
    range(count).map(async () => {
      const registerDto: RegisterUserByUsernameDto = {
        scope: BUBBLEPAL_NS,
        username: faker.internet.userName().replace(/\./g, '_'),
        password: 'Hai12345',
      };
      const userResp = await auth.register({ body: registerDto });
      const user = userResp.data?.user;

      const updateDto: UpdateUserDto = {
        avatar: faker.image.avatar(),
        registerRegion: faker.helpers.arrayElement(districts),
        email: faker.internet.email(),
        language: faker.helpers.arrayElement(['简体中文', '英文']),
        nickname: faker.person.fullName(),
        phone: faker.helpers.fromRegExp('135[0-9]{8}'),
        dialingPrefix: '+86',
      };
      await auth.updateUser({ userId: user?.id, body: updateDto });
    })
  );
};

export const cookAdminUsers = async () => {
  const adminUsers: CreateUserDto[] = [
    {
      avatar: faker.image.avatar(),
      username: 'fcp-xwb',
      password: 'xwb@Fcp34',
      nickname: '管理员-xwb',
      ns: CORP_NS,
    },
    {
      avatar: faker.image.avatar(),
      username: 'test',
      password: 'Test12343',
      nickname: '测试',
      ns: CORP_NS,
    },
    {
      avatar: faker.image.avatar(),
      password: "-?hRX4^2|6'c",
      username: 'z8o7q',
      nickname: '祖创开发',
      ns: BUBBLEPAL_NS,
    },
  ];

  await Promise.all(
    adminUsers.map(async (admin) => {
      const createResp = await auth.createUser({
        body: admin,
      });
      const createdAdmin = createResp.data;
      await auth.createSession({
        body: {
          uid: createdAdmin.id,
          expireAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10).toISOString(),
        },
      });
    })
  );
};

export const cookEmployee = async (count = 30) => {
  await Promise.all(
    range(count).map(async () => {
      const dto: CreateUserDto = {
        avatar: faker.image.avatar(),
        registerRegion: faker.helpers.arrayElement(districts),
        email: faker.internet.email(),
        language: faker.helpers.arrayElement(['简体中文', '英文']),
        nickname: faker.person.fullName(),
        ns: faker.helpers.arrayElement([
          `${CORP_NS}/hr-dept`,
          `${CORP_NS}/it-dept`,
          `${CORP_NS}/market-dept`,
          `${CORP_NS}/administration-dept`,
        ]),
        phone: faker.helpers.fromRegExp('135[0-9]{8}'),
        username: faker.internet.userName().replace(/\./g, '_'),
        password: 'Hai12345',
        roles: [...faker.helpers.arrayElements(Object.values(ROLES)), 'biz:user'],
        dialingPrefix: '+86',
      };
      await auth.createUser({ body: dto });
    })
  );
};

export const cookPartnerUsers = async () => {
  const roles = [
    'biz:user',
    'biz:bubblepal-user',
    'pt:hvv.pwc:admin',
    'pt:hvv.pm:admin',
    'pt:hvv.pp:admin',
    'pt:hvv.rm:admin',
    'pt:hvv.sm:admin',
    'pt:hvv.sl:admin',
    'pt:hvv.dcpam:admin',
    'pt:hvv.dcps:admin',
    'pt:hvv.dce:admin',
    'pt:hvv.cdcc:admin',
    'pt:hvv.dsppm:admin',
    'pt:hvv.dca:admin',
    'pt:hvv.plms:admin',
  ];
  const partnerUsers: CreateUserDto[] = [
    {
      avatar: faker.image.avatar(),
      username: 'amber',
      password: 'Hai12345',
      nickname: 'amber',
      ns: 'amber',
      email: 'test@amber.com',
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: 'tylor',
      password: 'Hai12345',
      nickname: 'tylor',
      ns: 'tylor',
      email: 'test@tylor.com',
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: 'ashods',
      password: 'Hai12345',
      nickname: 'ashods',
      ns: 'ashods',
      email: 'test@ashods.com',
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: 'why',
      password: 'Hai12345',
      nickname: 'why',
      ns: 'why',
      email: 'test@why.com',
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: 'zhaohong',
      password: 'Hai12345',
      nickname: 'zhaohong',
      ns: 'zhaohong',
      email: 'test@zhaohong.com',
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: 'kikyoo33',
      password: 'Hai12345',
      nickname: 'kikyoo33',
      ns: 'kikyoo33',
      email: 'test@kikyoo33.com',
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: 'johnyin415',
      password: 'Hai12345',
      nickname: 'johnyin415',
      ns: 'johnyin415',
      email: 'test@johnyin415.com',
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: 'helloworldhc',
      password: 'Hai12345',
      nickname: 'helloworldhc',
      ns: 'helloworldhc',
      email: 'test@helloworldhc.com',
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: 'zixu',
      password: 'Hai12345',
      nickname: 'zixu',
      ns: 'zixu',
      email: 'test@zixu.com',
      roles,
    },
  ];
  await Promise.all(
    partnerUsers.map(async (user) => {
      await auth.createUser({
        body: user,
      });
    })
  );
};
