import { faker } from "@faker-js/faker";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { aesDecrypt, aesEncrypt } from "@repo/ts-utils/crypt";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { JOB_SYNC_RECIPIENT } from "src/config/constants";
import { NamespaceService } from "src/namespace/namespace.service";

import { CreateUserDto } from "./dto/create-user.dto";
import { User, UserSchema } from "./entities/user.entity";
import { UserService } from "./user.service";

const mockUser: CreateUserDto = {
  email: "aaa@aa.com",
  password: "123456",
  username: "kitty",
  ns: "haivivi.com/pal",
  phone: "13510000000",
};

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-auth-user-test`;

describe("UserService", () => {
  let mongoConnection: Connection;
  let service: UserService;
  let userModel: Model<User>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    userModel = mongoConnection.model<User>(User.name, UserSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: userModel,
        },
        {
          provide: getQueueToken(JOB_SYNC_RECIPIENT),
          useValue: {
            add: jest.fn(),
          },
        },
        {
          provide: NamespaceService,
          useValue: {
            getByFullPath: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    await userModel.syncIndexes();
  });

  afterAll(async () => {
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  describe("createUser", () => {
    it("should create a user", async () => {
      const user = await service.create(mockUser);
      expect(user).toBeDefined();

      const { password, ...rest } = mockUser;
      expect(user).toMatchObject(rest);
      expect(user.checkPassword(password)).toBeTruthy();
    });

    it("should validate index", async () => {
      await expect(
        service.create({
          username: "kitty",
          ns: "haivivi.com/pal",
        }),
      ).resolves.toBeDefined();
      await expect(
        service.create({
          username: "kitty",
          ns: "haivivi.com/pal",
        }),
      ).rejects.toThrowError();
      await expect(
        service.create({
          username: "kitty",
          ns: "haivivi.com1/pal",
        }),
      ).resolves.toBeDefined();

      await expect(
        service.create({
          phone: "18888888888",
          ns: "haivivi.com/pal",
        }),
      ).resolves.toBeDefined();
      await expect(
        service.create({
          phone: "18888888888",
          ns: "haivivi.com/pal",
        }),
      ).rejects.toThrowError();
      await expect(
        service.create({
          phone: "18888888888",
          ns: "haivivi.com1/pal",
        }),
      ).resolves.toBeDefined();

      await expect(
        service.create({
          phone: "18888888888",
          dialingPrefix: "86",
          ns: "haivivi.com/pal",
        }),
      ).resolves.toBeDefined();
      await expect(
        service.create({
          phone: "18888888888",
          dialingPrefix: "86",
          ns: "haivivi.com/pal",
        }),
      ).rejects.toThrowError();
      await expect(
        service.create({
          phone: "18888888888",
          dialingPrefix: "86",
          ns: "haivivi.com1/pal",
        }),
      ).resolves.toBeDefined();

      // 同一个手机号，不同区号
      await expect(
        service.create({
          phone: "18888888888",
          dialingPrefix: "99",
          ns: "haivivi.com/pal",
        }),
      ).resolves.toBeDefined();

      await expect(
        service.create({
          email: "aaa@test.com",
          ns: "haivivi.com/pal",
        }),
      ).resolves.toBeDefined();
      await expect(
        service.create({
          email: "aaa@test.com",
          ns: "haivivi.com/pal",
        }),
      ).rejects.toThrowError();
      await expect(
        service.create({
          email: "aaa@test.com",
          ns: "haivivi.com1/pal",
        }),
      ).resolves.toBeDefined();
    });
  });

  describe("findByLogin", () => {
    it("should find a user by login", async () => {
      const user = await service.create(mockUser);
      const found = await service.findByLogin(user.username);
      expect(found).toBeDefined();

      const { password, ...rest } = mockUser;
      expect(found).toMatchObject(rest);
      expect(await found.checkPassword(password)).toBeFalsy();
    });
  });

  describe("findByLoginWithPassword", () => {
    it("should find a user by login", async () => {
      const user = await service.create(mockUser);
      const found = await service.findByLoginWithPassword(
        user.username,
        "haivivi.com",
      );

      expect(found).toBeDefined();
      expect(await found.checkPassword(mockUser.password)).toBeTruthy();
    });

    it("should find a user by phone login", async () => {
      await service.create({
        phone: "12345678901",
        ns: "haivivi.com/pal",
        dialingPrefix: "+86",
        password: "123456",
      });

      // 错误scope
      let found = await service.findByLoginWithPassword(
        "+86-12345678901",
        "haivivi",
      );

      expect(found).toBeNull();
      // 正确scope
      found = await service.findByLoginWithPassword(
        "+86-12345678901",
        "haivivi.com",
      );
      expect(found).toBeDefined();
      expect(await found.checkPassword("123456")).toBeTruthy();
    });

    it("should find a user with same username and phone", async () => {
      await service.create({
        ns: "haivivi.com/pal",
        password: "123456",
        phone: "username",
        dialingPrefix: "test",
      });

      const user = await service.create({
        username: "test-username",
        password: "123456",
        ns: "haivivi.com/pal",
      });

      //手机号定义成成用户名的样子，确保找到的是正确的用户名
      const found = await service.findByLoginWithPassword(
        "test-username",
        "haivivi.com",
      );
      expect(found.id).toBe(user.id);
    });
  });

  describe("countUser", () => {
    it("should count users", async () => {
      await service.create(mockUser);
      const count = await service.count({});
      expect(count).toBe(1);
    });
  });

  describe("listUser", () => {
    it("should list users", async () => {
      await service.create(mockUser);
      const users = await service.list({});
      expect(users).toBeDefined();
      expect(users).toHaveLength(1);
    });
  });

  describe("updateUser", () => {
    it("should update a user", async () => {
      const user = await service.create(mockUser);
      const updateDoc = { intro: "updated intro" };
      const updated = await service.update(user.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("updateUserIp", () => {
    it("should update a user ip", async () => {
      const user = await service.create(mockUser);
      const lastLoginIp = "2.2.2.2";
      const updated = await service.updateIp(user.id, lastLoginIp);
      expect(updated).toBeDefined();
      expect(updated.lastLoginIp).toEqual(lastLoginIp);
    });
  });

  describe("deleteUser", () => {
    it("should delete a user", async () => {
      const user = await service.create(mockUser);
      await service.delete(user.id);
      const found = await service.get(user.id);
      expect(found).toEqual(null);
    });
  });

  describe("getUser", () => {
    it("should get a user", async () => {
      const user = await service.create(mockUser);
      const found = await service.get(user.id);
      expect(found).toBeDefined();

      const { password, ...rest } = mockUser;
      expect(found).toMatchObject(rest);
      expect(found.checkPassword(password)).toBeTruthy();
    });
  });

  describe("upsertUser", () => {
    it("should upsert a user", async () => {
      const user = await service.upsert(mockUser);
      expect(user).toBeDefined();
      const { password, ...rest } = mockUser;
      delete rest.phone;
      expect(user).toMatchObject(rest);
      expect(user.checkPassword(password)).toBeTruthy();
    });
  });

  describe("encrypt and decrypt phone", () => {
    it("encrypted phone should remain consistent", async () => {
      const phone = mockUser.phone;
      const cipher = aesEncrypt(
        phone,
        settings.crypto.secret,
        settings.crypto.salt,
      );
      const user = await service.create(mockUser);
      const encryptedPhone = (await service.get(user.id)).phoneEncrypted;
      expect(cipher).toBe(encryptedPhone);
      expect(phone).toBe(user.phone);
    });

    it("decrypted phone should equal original phone", async () => {
      const phone = mockUser.phone;
      const user = await service.create(mockUser);
      const encryptedPhone = (await service.get(user.id)).phoneEncrypted;
      const decryptedPhone = aesDecrypt(
        encryptedPhone,
        settings.crypto.secret,
        settings.crypto.salt,
      );
      expect(decryptedPhone).toBe(phone);
    });
  });

  describe("restrictRoles", () => {
    it("should restrict roles", async () => {
      const user1 = await service.create({
        ...mockUser,
        phone: faker.phone.number(),
        email: faker.internet.email(),
        username: "user1",
        ns: "haivivi/a",
        roles: ["r1", "r3"],
      });
      const user2 = await service.create({
        ...mockUser,
        phone: faker.phone.number(),
        email: faker.internet.email(),
        username: "user2",
        ns: "haivivi/a/b",
        roles: ["r1", "r3", "r4"],
      });
      const user3 = await service.create({
        ...mockUser,
        phone: faker.phone.number(),
        email: faker.internet.email(),
        username: "user3",
        ns: "haivivi/a/c",
        roles: ["r1", "r2"],
      });
      const user4 = await service.create({
        ...mockUser,
        phone: faker.phone.number(),
        email: faker.internet.email(),
        username: "user4",
        ns: "haivivi/a/c/d",
        roles: ["r2", "r4"],
      });
      await service.restrictRoles("haivivi", {
        roles: ["r1", "r4", "r5"],
      });
      expect((await service.get(user1.id)).roles).toEqual(["r1"]);
      expect((await service.get(user2.id)).roles).toEqual(["r1", "r4"]);
      expect((await service.get(user3.id)).roles).toEqual(["r1"]);
      expect((await service.get(user4.id)).roles).toEqual(["r4"]);
    });

    it("should retain roles matching regex patterns", async () => {
      const user1 = await service.create({
        ...mockUser,
        phone: faker.phone.number(),
        email: faker.internet.email(),
        username: "user1",
        ns: "haivivi/a",
        roles: ["admin", "super_admin", "user", "guest"],
      });
      const user2 = await service.create({
        ...mockUser,
        phone: faker.phone.number(),
        email: faker.internet.email(),
        username: "user2",
        ns: "haivivi/a/b",
        roles: ["admin", "super_admin", "manager"],
      });
      await service.restrictRoles("haivivi", {
        roles: ["user"],
        retainRoleRegexes: ["^.*admin.*$"],
      });
      expect((await service.get(user1.id)).roles.sort()).toEqual(
        ["admin", "super_admin", "user"].sort(),
      );
      expect((await service.get(user2.id)).roles.sort()).toEqual(
        ["admin", "super_admin"].sort(),
      );
    });
  });
});
