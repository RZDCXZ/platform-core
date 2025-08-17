import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createSession,
  createUser,
  CreateUserDto,
  register,
  RegisterUserByUsernameDto,
  updateUser,
  UpdateUserDto,
} from "@haivivi/auth-sdk-ts-fetch";
import { lodash } from "@repo/ts-utils/lodash";

import { settings } from "../../settings";
import { district } from "./district.data";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);
const districts = [
  ...Object.keys(district.province_list),
  ...Object.keys(district.city_list),
  ...Object.keys(district.county_list),
];

export const cookUsers = async (count = 30) => {
  await Promise.all(
    lodash.range(count).map((_) =>
      limit(async () => {
        const registerDto: RegisterUserByUsernameDto = {
          scope: settings.bubblepal.ns,
          username: faker.internet.username().replace(/\./g, "_"),
          password: "Hai12345",
        };
        const userResp = await register({ body: registerDto });
        const user = userResp.data?.user;

        const updateDto: UpdateUserDto = {
          avatar: faker.image.avatar(),
          registerRegion: faker.helpers.arrayElement(districts),
          email: faker.internet.email(),
          language: faker.helpers.arrayElement(["简体中文", "英文"]),
          nickname: faker.person.fullName(),
          phone: faker.helpers.fromRegExp("135[0-9]{8}"),
          dialingPrefix: "+86",
        };
        await updateUser({ path: { userId: user?.id }, body: updateDto });
      }),
    ),
  );
};

export const cookAdminUsers = async () => {
  const adminUsers: CreateUserDto[] = [
    {
      avatar: faker.image.avatar(),
      username: "fcp-xwb",
      password: "xwb@Fcp34",
      nickname: "管理员-xwb",
      ns: settings.corp.ns,
    },
    {
      avatar: faker.image.avatar(),
      username: "test",
      password: "Test12343",
      nickname: "测试",
      ns: settings.corp.ns,
    },
    {
      avatar: faker.image.avatar(),
      password: "-?hRX4^2|6'c",
      username: "z8o7q",
      nickname: "祖创开发",
      ns: settings.bubblepal.ns,
      roles: ["sys:pal-admin"],
    },
  ];

  await Promise.all(
    adminUsers.map((admin) =>
      limit(async () => {
        const createResp = await createUser({
          body: admin,
        });
        const createdAdmin = createResp.data;
        await createSession({
          body: {
            uid: createdAdmin.id,
            expireAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10),
          },
        });
      }),
    ),
  );
};

export const cookEmployee = async (count = 30) => {
  await Promise.all(
    lodash.range(count).map(() =>
      limit(async () => {
        const dto: CreateUserDto = {
          avatar: faker.image.avatar(),
          registerRegion: faker.helpers.arrayElement(districts),
          email: faker.internet.email(),
          language: faker.helpers.arrayElement(["简体中文", "英文"]),
          nickname: faker.person.fullName(),
          ns: faker.helpers.arrayElement([
            `${settings.corp.ns}/hr-dept`,
            `${settings.corp.ns}/it-dept`,
            `${settings.corp.ns}/market-dept`,
            `${settings.corp.ns}/administration-dept`,
          ]),
          phone: faker.helpers.fromRegExp("135[0-9]{8}"),
          username: faker.internet.username().replace(/\./g, "_"),
          password: "Hai12345",
          roles: [
            ...faker.helpers.arrayElements(settings.roles.split(",")),
            "biz:user",
          ],
          dialingPrefix: "+86",
        };
        await createUser({ body: dto });
      }),
    ),
  );
};

export const cookPartnerUsers = async () => {
  const roles = [
    "biz:user",
    "biz:bubblepal-user",
    "pt:hvv.pwc:admin",
    "pt:hvv.pm:admin",
    "pt:hvv.pp:admin",
    "pt:hvv.rm:admin",
    "pt:hvv.sm:admin",
    "pt:hvv.sl:admin",
    "pt:hvv.dcpam:admin",
    "pt:hvv.dcps:admin",
    "pt:hvv.dce:admin",
    "pt:hvv.cdcc:admin",
    "pt:hvv.dsppm:admin",
    "pt:hvv.dca:admin",
    "pt:hvv.dlm:admin",
    "pt:hvv.rpc:admin",
    "pt:hvv.mpm:admin",
  ];
  const partnerUsers: CreateUserDto[] = [
    {
      avatar: faker.image.avatar(),
      username: "amber",
      password: "Hai12345",
      nickname: "amber",
      ns: "amber",
      email: "test@amber.com",
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: "tylor",
      password: "Hai12345",
      nickname: "tylor",
      ns: "tylor",
      email: "test@tylor.com",
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: "ashods",
      password: "Hai12345",
      nickname: "ashods",
      ns: "ashods",
      email: "test@ashods.com",
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: "why",
      password: "Hai12345",
      nickname: "why",
      ns: "why",
      email: "test@why.com",
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: "zhaohong",
      password: "Hai12345",
      nickname: "zhaohong",
      ns: "zhaohong",
      email: "test@zhaohong.com",
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: "kikyoo33",
      password: "Hai12345",
      nickname: "kikyoo33",
      ns: "kikyoo33",
      email: "test@kikyoo33.com",
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: "johnyin415",
      password: "Hai12345",
      nickname: "johnyin415",
      ns: "johnyin415",
      email: "test@johnyin415.com",
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: "helloworldhc",
      password: "Hai12345",
      nickname: "helloworldhc",
      ns: "helloworldhc",
      email: "test@helloworldhc.com",
      roles,
    },
    {
      avatar: faker.image.avatar(),
      username: "zixu",
      password: "Hai12345",
      nickname: "zixu",
      ns: "zixu",
      email: "test@zixu.com",
      roles,
    },
  ];
  await Promise.all(
    partnerUsers.map((user) =>
      limit(async () => {
        await createUser({
          body: user,
        });
      }),
    ),
  );
};
