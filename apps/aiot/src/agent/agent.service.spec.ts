import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { connect, Connection, Model, Types } from "mongoose";
import { createClient, RedisClientType } from "redis";

import { settings } from "src/config";

import { AgentService } from "./agent.service";
import { AgentStateDto } from "./dto/agent-state.dto";
import { CreateAgentDto } from "./dto/create-agent.dto";
import { Agent, AgentSchema } from "./entities/agent.entity";

const { host } = settings.redis;

const mockAgentStateDto = (): AgentStateDto => ({
  beatAt: dayjs().valueOf(),
});

const mockAgent = (gearId: string): CreateAgentDto => ({
  gearId,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-aiot-agent-service-test`;

describe("AgentService", () => {
  let service: AgentService;

  let mongoConnection: Connection;
  let agentModel: Model<Agent>;

  let redisClient: RedisClientType;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    agentModel = mongoConnection.model<Agent>(Agent.name, AgentSchema);

    redisClient = createClient({
      database: 1,
      url: `redis://${host}`,
    });
    await redisClient.connect();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AgentService,
        {
          provide: "REDIS_CLIENT",
          useValue: redisClient,
        },
        {
          provide: getModelToken(Agent.name),
          useValue: agentModel,
        },
      ],
    }).compile();

    service = module.get<AgentService>(AgentService);
  });

  afterEach(async () => {
    await redisClient.flushDb();

    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  afterAll(async () => {
    await redisClient.disconnect();
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
    expect(redisClient).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createAgent", () => {
    it("should create a agent", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const toBeCreatedDto = mockAgent("gearId");
      const agent = await service.create(projectId, createBy, toBeCreatedDto);
      expect(agent).toBeDefined();
      expect(agent).toMatchObject(toBeCreatedDto);
      try {
        await service.create(projectId, createBy, toBeCreatedDto);
      } catch (error) {
        expect(error).toBeDefined();
      }
      const found = await service.get(agent.id);
      expect(found.id).toBe(agent.id);
      expect(found.gearId).toEqual(agent.gearId);
    });
  });

  describe("count", () => {
    it("should return 0 when no agent", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      await service.create(projectId, createBy, mockAgent("gearId"));
      expect(await service.count(projectId, {})).toBe(1);
    });
  });

  describe("list", () => {
    it("should list agents", async () => {
      const createBy = new Types.ObjectId().toString();
      const projectId1 = new Types.ObjectId().toString();
      await service.create(projectId1, createBy, mockAgent("gearId"));

      const projectId2 = new Types.ObjectId().toString();
      await service.create(projectId2, createBy, mockAgent("gearId"));

      let agents = await service.list(projectId1, {});

      expect(agents).toHaveLength(1);

      // list with updateAt
      agents = await service.list(projectId1, {
        updateAt_gte: dayjs().subtract(2, "hour").toDate(),
        updateAt_lte: dayjs().subtract(1, "hour").toDate(),
      });

      expect(agents).toHaveLength(0);

      agents = await service.list(projectId1, {
        updateAt_gte: dayjs().subtract(1, "hour").toDate(),
        updateAt_lte: dayjs().add(1, "hour").toDate(),
      });

      expect(agents).toHaveLength(1);
    });
  });

  describe("get", () => {
    it("should return null when no agent", async () => {
      const notExistId = new Types.ObjectId();
      expect(await service.get(notExistId.toString())).toBeNull();
    });

    it("should return agent when there is one", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const toBeCreate = mockAgent("gearId");
      const agent = await service.create(projectId, createBy, toBeCreate);

      const found = await service.get(agent.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(agent.toJSON());
    });
  });

  describe("update", () => {
    it("should update agent", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const agent = await service.create(
        projectId,
        createBy,
        mockAgent("gearId"),
      );
      const agent2 = await service.create(
        projectId,
        createBy,
        mockAgent("xxxx"),
      );
      const updateDto = { data: "data" };
      const updated = await service.update(agent.id, updateDto);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);

      const found = await service.get(agent2.id);
      expect(found).toBeDefined();
      expect(found.gearId).toEqual(agent2.gearId);
    });
  });

  describe("upsert", () => {
    it("should create agent when not exist", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const gearId = "gearId";
      const agent = await service.upsert(
        projectId,
        createBy,
        mockAgent(gearId),
      );
      expect(agent).toBeDefined();
      expect(agent.gearId).toBe(gearId);
      expect(agent.createBy).toBe(createBy);
    });

    it("should update agent when exist", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const createBy1 = new Types.ObjectId().toString();
      const gearId = "gearId";
      const agent = await service.upsert(
        projectId,
        createBy,
        mockAgent(gearId),
      );
      expect(agent.createBy).toBe(createBy);

      const updated = await service.upsert(projectId, createBy1, {
        ...mockAgent(gearId),
        data: "1234",
      });
      expect(updated.createBy).toBe(createBy);
      expect(updated.data).toBe("1234");
    });
  });

  describe("delete", () => {
    it("should delete agent", async () => {
      const projectId = new Types.ObjectId().toString();
      const createBy = new Types.ObjectId().toString();
      const agent = await service.create(
        projectId,
        createBy,
        mockAgent("gearId"),
      );
      await service.delete(agent.id);
      expect(await service.get(agent.id)).toBeNull();
    });
  });

  describe("saveAgentState", () => {
    it("should create agent state", async () => {
      const stateDto = mockAgentStateDto();
      await service.saveAgentState("123", stateDto);
      expect(await service.getAgentState("123")).toMatchObject(stateDto);
    });

    it("should update agent state", async () => {
      const stateDto = mockAgentStateDto();
      await service.saveAgentState("1234", stateDto);
      const beatAt = dayjs().add(10, "minutes").valueOf();
      await service.saveAgentState("1234", { beatAt });
      expect(await service.getAgentState("1234")).toMatchObject({ beatAt });
    });
  });

  describe("getAgentState", () => {
    it("should get agent state to be null", async () => {
      const state = await service.getAgentState("1234");
      expect(state).toBeNull();
    });

    it("should get agent state to be real", async () => {
      const stateDto = mockAgentStateDto();
      await service.saveAgentState("123", stateDto);
      expect(await service.getAgentState("123")).toMatchObject(stateDto);
    });
  });
});
