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

import { range } from "lodash";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
import { district } from "./district.data";
const limit = pLimit(settings.concurrency);
const districts = [
  ...Object.keys(district.province_list),
  ...Object.keys(district.city_list),
  ...Object.keys(district.county_list),
];

export const cookUsers = async (count: number = 100) => {
  await Promise.all(
    range(count).map((_) =>
      limit(async () => {
        const registerDto: RegisterUserByUsernameDto = {
          scope: settings.bubblepal.ns,
          username: faker.internet.username().replace(/\./g, "_"),
          password: "Hai12345",
        };
        const userResp = await safeCreate(() =>
          register({ body: registerDto }),
        );
        if (!userResp) return;
        const user = userResp.data?.user;

        const updateDto: UpdateUserDto = {
          avatar: faker.image.personPortrait(),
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
      avatar: faker.image.personPortrait(),
      username: "fcp-xwb",
      password: "xwb@Fcp34",
      nickname: "管理员-xwb",
      ns: settings.corp.ns,
    },
    {
      avatar: faker.image.personPortrait(),
      username: "test",
      password: "Test12343",
      nickname: "测试",
      ns: settings.corp.ns,
    },
    {
      avatar: faker.image.personPortrait(),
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
        const createResp = await safeCreate(() =>
          createUser({
            body: admin,
          }),
        );
        if (!createResp) return;
        const createdAdmin = createResp.data;
        await safeCreate(() =>
          createSession({
            body: {
              uid: createdAdmin.id,
              expireAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10),
            },
          }),
        );
      }),
    ),
  );
};

export const cookEmployee = async (count = 30) => {
  await Promise.all(
    range(count).map(() =>
      limit(async () => {
        const dto: CreateUserDto = {
          avatar: faker.image.personPortrait(),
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
        await safeCreate(() => createUser({ body: dto }));
      }),
    ),
  );
};

export const cookPartnerUsers = async () => {
  const roles = [
    "biz:user",
    "biz:bubblepal-user",
    "sys:root",
    "sys:service",
    "sys:pal-admin",
    "sys:palgear-admin",
    "sys:pms-admin",
    "biz:bubblepal-csr",
    "biz:work-report-admin",
    "biz:work-report-viewer",
    "biz:www-editor",
    "biz:work-stock-admin",
    "biz:work-stock-viewer",
    "biz:work-stock-editor",
    "biz:pal-editor",
    "biz:resource-editor",
    "biz:portal:editor",
    "biz:portal:viewer",
    "pt:hvv.pwc:admin",
    "pt:hvv.pwc:editor",
    "pt:hvv.pwc:viewer",
    "pt:hvv.pm:admin",
    "pt:hvv.pm:editor",
    "pt:hvv.pm:viewer",
    "pt:hvv.pp:admin",
    "pt:hvv.pp:editor",
    "pt:hvv.pp:viewer",
    "pt:hvv.rm:admin",
    "pt:hvv.rm:editor",
    "pt:hvv.rm:viewer",
    "pt:hvv.sm:admin",
    "pt:hvv.sm:editor",
    "pt:hvv.sm:viewer",
    "pt:hvv.sm:erp-op",
    "pt:hvv.sl:admin",
    "pt:hvv.sl:editor",
    "pt:hvv.sl:viewer",
    "pt:hvv.sl:cs",
    "pt:hvv.dcpam:admin",
    "pt:hvv.dcpam:editor",
    "pt:hvv.dcpam:viewer",
    "pt:hvv.dcps:admin",
    "pt:hvv.dcps:editor",
    "pt:hvv.dcps:viewer",
    "pt:hvv.dce:admin",
    "pt:hvv.dce:editor",
    "pt:hvv.dce:viewer",
    "pt:hvv.cdcc:admin",
    "pt:hvv.cdcc:editor",
    "pt:hvv.cdcc:viewer",
    "pt:hvv.dsppm:admin",
    "pt:hvv.dsppm:editor",
    "pt:hvv.dsppm:viewer",
    "sys:manufacturer-bot",
    "pt:hvv.dca:viewer",
    "pt:hvv.dca:editor",
    "pt:hvv.dca:admin",
    "pt:hvv.dlm:viewer",
    "pt:hvv.dlm:editor",
    "pt:hvv.dlm:admin",
    "pt:hvv.rpc:viewer",
    "pt:hvv.rpc:editor",
    "pt:hvv.rpc:admin",
    "pt:hvv.mpm:admin",
    "pt:hvv.mpm:editor",
    "pt:hvv.mpm:viewer",
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
    "pt:hvv.mm:admin",
    "pt:hvv.mm:editor",
    "pt:hvv.mm:viewer",
    "pt:hvv.cpb:admin",
    "pt:hvv.cpb:editor",
    "pt:hvv.cpb:viewer",
    "pt:hvv.apc:admin",
    "pt:hvv.apc:editor",
    "pt:hvv.apc:viewer",
    "pt:hvv.bm:admin",
    "pt:hvv.bm:editor",
    "pt:hvv.bm:viewer",
    "pt:hvv.cf:admin",
    "pt:hvv.cf:editor",
    "pt:hvv.cf:viewer",
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
    "pt:hvv.am:admin",
    "pt:hvv.am:editor",
    "pt:hvv.am:viewer",
    "pt:hvv.um:admin",
    "pt:hvv.um:editor",
    "pt:hvv.um:viewer",
    "pt:hvv.ach:admin",
    "pt:hvv.ach:editor",
    "pt:hvv.ach:viewer",
    "pt:hvv.fm:admin",
    "pt:hvv.fm:editor",
    "pt:hvv.fm:viewer",
  ];
  const partnerUsers: CreateUserDto[] = [
    {
      avatar: faker.image.personPortrait(),
      username: "amber",
      password: "Hai12345",
      nickname: "amber",
      ns: "amber",
      email: "test@amber.com",
      roles,
    },
    {
      avatar: faker.image.personPortrait(),
      username: "tylor",
      password: "Hai12345",
      nickname: "tylor",
      ns: "tylor",
      email: "test@tylor.com",
      roles,
    },
    {
      avatar: faker.image.personPortrait(),
      username: "ashods",
      password: "Hai12345",
      nickname: "ashods",
      ns: "ashods",
      email: "test@ashods.com",
      roles,
    },
    {
      avatar: faker.image.personPortrait(),
      username: "why",
      password: "Hai12345",
      nickname: "why",
      ns: "why",
      email: "test@why.com",
      roles,
    },
    {
      avatar: faker.image.personPortrait(),
      username: "zhaohong",
      password: "Hai12345",
      nickname: "zhaohong",
      ns: "zhaohong",
      email: "test@zhaohong.com",
      roles,
    },
    {
      avatar: faker.image.personPortrait(),
      username: "johnyin415",
      password: "Hai12345",
      nickname: "johnyin415",
      ns: "johnyin415",
      email: "test@johnyin415.com",
      roles,
    },
    {
      avatar: faker.image.personPortrait(),
      username: "orenna",
      password: "Hai12345",
      nickname: "orenna",
      ns: "orenna",
      email: "test@orenna.com",
      roles,
    },
    {
      avatar: faker.image.personPortrait(),
      username: "yxr",
      password: "Hai12345",
      nickname: "yxr",
      ns: "yxr",
      email: "test@yxr.com",
      roles,
    },
  ];
  await Promise.all(
    partnerUsers.map((user) =>
      limit(async () => {
        await safeCreate(() =>
          createUser({
            body: user,
          }),
        );
      }),
    ),
  );
};
