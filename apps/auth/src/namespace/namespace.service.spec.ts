import { faker } from "@faker-js/faker/locale/af_ZA";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { JOB_SYNC_RECIPIENT } from "src/config/constants";
import { User, UserService } from "src/user";

import { CreateNamespaceDto } from "./dto/create-namespace.dto";
import { EmailStatus, EmailTransporter } from "./entities/email.entity";
import { Namespace, NamespaceSchema } from "./entities/namespace.entity";
import { SmsStatus, SmsTransporter } from "./entities/sms.entity";
import { SyncRecipientStatus } from "./entities/sync-recipient.entity";
import { NamespaceService } from "./namespace.service";

const mockNamespace = (ns: string, parent?: string): CreateNamespaceDto => ({
  key: ns,
  name: "Test",
  parent,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-auth-namespace-service`;

describe("NamespaceService", () => {
  let mongoConnection: Connection;
  let service: NamespaceService;
  let namespaceModel: Model<Namespace>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    namespaceModel = mongoConnection.model<Namespace>(
      Namespace.name,
      NamespaceSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NamespaceService,
        {
          provide: getModelToken(Namespace.name),
          useValue: namespaceModel,
        },
        {
          provide: getQueueToken(JOB_SYNC_RECIPIENT),
          useValue: {},
        },
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<NamespaceService>(NamespaceService);
    await namespaceModel.syncIndexes();
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createNamespace", () => {
    it("should create a namespace", async () => {
      const toBeCreated = mockNamespace("n-1");
      const namespace = await service.create(toBeCreated);
      expect(namespace).toBeDefined();
      expect(namespace).toMatchObject(toBeCreated);

      await expect(service.create(toBeCreated)).rejects.toThrowError();

      await expect(
        service.create({
          ...toBeCreated,
          parent: "xxxx",
        }),
      ).resolves.toBeDefined();
    });
  });

  describe("getNamespace", () => {
    it("should get a namespace by id", async () => {
      const toBeCreated = mockNamespace("n-1");
      const namespace = await service.create(toBeCreated);
      expect(namespace).toBeDefined();

      const foundByNs = await service.get(namespace.id);
      expect(foundByNs).toBeDefined();
      expect(foundByNs).toMatchObject(toBeCreated);
    });

    it("should get a namespace by ns", async () => {
      const namespace1 = await service.create(mockNamespace("nn-1"));
      const namespace2 = await service.create(mockNamespace("nn-2"));
      const namespace3 = await service.create(mockNamespace("nn-2", "nn-1"));

      const found1 = await service.get("nn-1");
      expect(found1.id).toBe(namespace1.id);

      const found2 = await service.get("nn-2");
      expect(found2.id).toBe(namespace2.id);

      const found3 = await service.get("nn-1/nn-2");
      expect(found3.id).toBe(namespace3.id);
    });
  });

  describe("deleteNamespace", () => {
    it("should delete a namespace", async () => {
      const toBeCreated = mockNamespace("n-1");
      const namespace = await service.create(toBeCreated);
      expect(namespace).toBeDefined();

      await service.delete(namespace.id);
      const found = await service.get(namespace.key);
      expect(found).toEqual(null);
    });
  });

  describe("listNamespace", () => {
    it("should list namespaces", async () => {
      await service.create(mockNamespace("n-1"));
      await service.create(mockNamespace("n-2"));
      await service.create(mockNamespace("n-3"));
      const namespaces = await service.list({});
      expect(namespaces).toBeDefined();
      expect(namespaces).toHaveLength(3);
    });
  });

  describe("countNamespace", () => {
    it("should count namespaces", async () => {
      await service.create(mockNamespace("n-1"));
      const count = await service.count({});
      expect(count).toBe(1);
    });

    it("should count namespaces by key", async () => {
      await service.create(mockNamespace("n-2"));
      await service.create(mockNamespace("n-3"));
      await service.create(mockNamespace("n-4"));
      expect(await service.count({ key: ["n-2", "n-3"] })).toBe(2);
    });
  });

  describe("updateNamespace", () => {
    it("should update a namespace", async () => {
      const toBeCreated = mockNamespace("n-1");
      const namespace = await service.create(toBeCreated);
      const updateDoc = { name: "updated name" };
      const updated = await service.update(namespace.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });

    it("should update sms in namespace", async () => {
      const toBeCreated = mockNamespace("n-1");
      const namespace = await service.create(toBeCreated);
      const openSms = {
        sms: {
          status: SmsStatus.OPEN,
          transporter: SmsTransporter.ALIYUN,
          aliyun: {
            accessKeyId: "testKeyId",
            secretAccessKey: "testSecret",
            sign: "testSign",
            intlSign: "testIntlSign",
            template: "testTemplate",
            intlTemplate: "testIntlTemplate",
          },
        },
      };
      const openResult = await service.update(namespace.id, openSms);
      expect(openResult).toMatchObject(openSms);
      const closeSms = {
        sms: {
          status: SmsStatus.CLOSED,
        },
      };
      const closeResult = await service.update(namespace.id, closeSms);
      expect(closeResult).toMatchObject({ sms: { status: SmsStatus.CLOSED } });
    });

    it("should update email in namespace", async () => {
      const toBeCreated = mockNamespace("n-1");
      const namespace = await service.create(toBeCreated);
      const openEmail = {
        email: {
          status: EmailStatus.OPEN,
          transporter: EmailTransporter.NODEMAILER,
          nodemailer: {
            host: "test",
            port: "1234",
            secure: true,
            authorize: true,
            from: "user@example.com",
            username: "test",
            password: "test",
            htmlContent: "test",
          },
        },
      };
      const openResult = await service.update(namespace.id, openEmail);
      expect(openResult).toMatchObject(openEmail);
      const closeEmail = {
        email: {
          status: EmailStatus.OPEN,
        },
      };
      const closeResult = await service.update(namespace.id, closeEmail);
      expect(closeResult).toMatchObject({
        email: { status: EmailStatus.OPEN },
      });
    });
    it("should update syncRecipient in namespace", async () => {
      const toBeCreated = mockNamespace("n-1");
      const namespace = await service.create(toBeCreated);
      const openSyncRecipient = {
        syncRecipient: {
          status: SyncRecipientStatus.PAUSE,
          pushProjectKey: "testKey",
        },
      };
      const openResult = await service.update(namespace.id, openSyncRecipient);
      expect(openResult).toMatchObject(openSyncRecipient);
      const closeSyncRecipient = {
        syncRecipient: {
          status: SyncRecipientStatus.CLOSED,
          pushProjectKey: "",
        },
      };
      const closeResult = await service.update(
        namespace.id,
        closeSyncRecipient,
      );
      expect(closeResult).toMatchObject({
        syncRecipient: { status: SyncRecipientStatus.CLOSED },
      });
    });
  });

  describe("upsertNamespace", () => {
    it("should upsert a namespace", async () => {
      const toBeUpserted = mockNamespace("n-1");
      const namespace = await service.upsert(toBeUpserted);
      expect(namespace).toBeDefined();
      expect(namespace).toMatchObject(toBeUpserted);
    });
  });

  describe("getByFullPath", () => {
    it("should get a namespace by full path", async () => {
      const ns1 = await service.create({
        name: faker.company.name(),
        key: "a",
      });
      expect((await service.getByFullPath("a")).id).toBe(ns1.id);

      const ns2 = await service.create({
        name: faker.company.name(),
        key: "a",
        parent: "b",
      });
      expect((await service.getByFullPath("b/a")).id).toBe(ns2.id);

      const ns3 = await service.create({
        name: faker.company.name(),
        key: "a",
        parent: "c/b",
      });
      expect((await service.getByFullPath("c/b/a")).id).toBe(ns3.id);

      expect(await service.getByFullPath("a/b")).toBeNull();
    });
  });

  describe("restrictRoles", () => {
    it("should update self namespace roles", async () => {
      const ns1 = await service.create({
        name: faker.company.name(),
        key: "a",
      });

      await service.restrictRoles(ns1.id, { roles: ["r1", "r3"] });
      expect((await service.get(ns1.id)).registerDefaultRoles).toEqual([
        "r1",
        "r3",
      ]);
    });
    it("should update child namespace roles", async () => {
      const ns1 = await service.create({
        name: faker.company.name(),
        key: "a",
        registerDefaultRoles: ["r1", "r2"],
      });
      const ns2 = await service.create({
        name: faker.company.name(),
        key: "b",
        parent: "a",
        registerDefaultRoles: ["r2", "r3"],
      });
      const ns3 = await service.create({
        name: faker.company.name(),
        key: "c",
        parent: "a/b",
        registerDefaultRoles: ["r2", "r3", "r4"],
      });
      const ns4 = await service.create({
        name: faker.company.name(),
        key: "d",
        parent: "a/b/c",
        registerDefaultRoles: ["r1", "r2", "r3"],
      });
      const ns5 = await service.create({
        name: faker.company.name(),
        key: "e",
        parent: "a/b/c",
      });

      await service.restrictRoles(ns1.id, { roles: ["r1", "r3", "r4"] });
      expect((await service.get(ns1.id)).registerDefaultRoles).toEqual([
        "r1",
        "r3",
        "r4",
      ]);
      expect((await service.get(ns2.id)).registerDefaultRoles).toEqual(["r3"]);
      expect((await service.get(ns3.id)).registerDefaultRoles).toEqual([
        "r3",
        "r4",
      ]);
      expect((await service.get(ns4.id)).registerDefaultRoles).toEqual([
        "r1",
        "r3",
      ]);
      expect((await service.get(ns5.id)).registerDefaultRoles).toEqual([]);
    });

    it("should retain roles matching regex patterns", async () => {
      const ns1 = await service.create({
        name: faker.company.name(),
        key: "a",
        registerDefaultRoles: [
          "admin",
          "user",
          "manager",
          "super_admin",
          "guest",
        ],
      });
      const ns2 = await service.create({
        name: faker.company.name(),
        key: "b",
        parent: "a",
        registerDefaultRoles: [
          "admin",
          "user",
          "manager",
          "super_admin",
          "guest",
        ],
      });

      // 使用正则表达式保留所有包含 'admin' 的角色
      await service.restrictRoles(ns1.id, {
        roles: ["user", "guest"],
        retainRoleRegexes: ["^.*admin.*$"],
      });

      // 父命名空间应该保留匹配正则的角色和指定的角色
      expect((await service.get(ns1.id)).registerDefaultRoles.sort()).toEqual(
        ["admin", "guest", "super_admin", "user"].sort(),
      );

      // 子命名空间也应该保留匹配正则的角色和指定的角色
      expect((await service.get(ns2.id)).registerDefaultRoles.sort()).toEqual(
        ["admin", "guest", "super_admin", "user"].sort(),
      );
    });
  });
});
