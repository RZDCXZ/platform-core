import { getQueueToken } from "@nestjs/bull";
import { JwtService } from "@nestjs/jwt";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { connect, Connection, Model } from "mongoose";

import { Role } from "src/common/role.guard";
import { settings } from "src/config";
import { JOB_SYNC_RECIPIENT } from "src/config/constants";
import { NamespaceService } from "src/namespace/namespace.service";
import { UserService } from "src/user";
import { User, UserSchema } from "src/user/entities/user.entity";

import { CreateSessionDto } from "./dto/create-session.dto";
import { Session, SessionSchema } from "./entities/session.entity";
import { SessionService } from "./session.service";

const mockSession = (uid: string): CreateSessionDto => ({
  expireAt: dayjs().add(7, "day").toDate(),
  uid,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-auth-session-test`;

describe("SessionService", () => {
  let sessionService: SessionService;
  let userService: UserService;
  let mongoConnection: Connection;
  let sessionModel: Model<Session>;
  let userModel: Model<User>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    sessionModel = mongoConnection.model<Session>(Session.name, SessionSchema);

    userModel = mongoConnection.model<User>(User.name, UserSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionService,
        {
          provide: getModelToken(Session.name),
          useValue: sessionModel,
        },
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: userModel,
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
            verify: jest.fn(),
          },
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

    sessionService = module.get<SessionService>(SessionService);
    userService = module.get<UserService>(UserService);
    await userModel.syncIndexes();
    await sessionModel.syncIndexes();
  });

  it("should be defined", () => {
    expect(sessionService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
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

  describe("createSession", () => {
    it("should create a session", async () => {
      const user = await userService.create({
        ns: "1234",
        roles: [Role.ADMIN],
      });
      const toBeCreated = mockSession(user.id);
      const session = await sessionService.create(toBeCreated);
      expect(session).toBeDefined();
      expect(session.user.id).toBe(user.id);
    });
  });

  describe("getSession", () => {
    it("should get a session", async () => {
      const user = await userService.create({
        ns: "1234",
        roles: [Role.ADMIN],
      });
      const toBeCreated = mockSession(user.id);
      const session = await sessionService.create(toBeCreated);
      expect(session).toBeDefined();

      const found = await sessionService.get(session.id);
      expect(found).toBeDefined();
      expect(session.user.id).toBe(user.id);
    });
  });

  describe("deleteSession", () => {
    it("should delete a session", async () => {
      const user = await userService.create({
        ns: "1234",
        roles: [Role.ADMIN],
      });
      const toBeCreated = mockSession(user.id);
      const session = await sessionService.create(toBeCreated);
      expect(session).toBeDefined();

      await sessionService.delete(session.id);
      const found = await sessionService.get(session.id);
      expect(found).toEqual(null);
    });
  });

  describe("listSession", () => {
    it("should list sessions", async () => {
      const user = await userService.create({
        ns: "1234",
        roles: [Role.ADMIN],
      });
      const toBeCreated1 = mockSession(user.id);
      const toBeCreated2 = mockSession(user.id);
      const toBeCreated3 = mockSession(user.id);
      await sessionService.create(toBeCreated1);
      await sessionService.create(toBeCreated2);
      await sessionService.create(toBeCreated3);
      const sessions = await sessionService.list({});
      expect(sessions).toBeDefined();
      expect(sessions).toHaveLength(3);
    });
  });

  describe("countSession", () => {
    it("should count sessions", async () => {
      const user = await userService.create({
        ns: "1234",
        roles: [Role.ADMIN],
      });
      const toBeCreated1 = mockSession(user.id);
      const toBeCreated2 = mockSession(user.id);
      const toBeCreated3 = mockSession(user.id);
      await sessionService.create(toBeCreated1);
      await sessionService.create(toBeCreated2);
      await sessionService.create(toBeCreated3);
      const count = await sessionService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("updateSession", () => {
    it("should update a session", async () => {
      const user = await userService.create({
        ns: "1234",
        roles: [Role.ADMIN],
      });
      const toBeCreated = mockSession(user.id);
      const session = await sessionService.create(toBeCreated);
      expect(session).toBeDefined();

      const updateDoc = { expireAt: dayjs().add(1, "day").toDate() };
      const updated = await sessionService.update(session.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated.expireAt).toEqual(updateDoc.expireAt);
    });
  });

  describe("findByKey", () => {
    it("should find a session by key", async () => {
      const user = await userService.create({
        ns: "1234",
        roles: [Role.ADMIN],
      });
      const toBeCreated = mockSession(user.id);
      const session = await sessionService.create(toBeCreated);
      expect(session).toBeDefined();

      const found = await sessionService.findByKey(session.key);
      expect(found).toBeDefined();
      expect(found.key).toBe(session.key);
    });
  });
});
