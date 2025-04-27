import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { lodash } from "@repo/ts-utils/lodash";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CounterService } from "./counter.service";
import { Counter, CounterSchema } from "./entities/counter.entity";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-aiot-counter-server-test`;

describe("CounterService", () => {
  let counterService: CounterService;
  let mongoConnection: Connection;
  let CounterModel: Model<Counter>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    CounterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CounterService,
        {
          provide: getModelToken(Counter.name),
          useValue: CounterModel,
        },
      ],
    }).compile();

    counterService = module.get<CounterService>(CounterService);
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

  it("should be defined", () => {
    expect(counterService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("incrementCounter", () => {
    it("should create a new counter", async () => {
      const count = await counterService.incrementCounter({
        name: "model-name",
      });
      expect(count).toBeDefined();
      expect(count).toBe(1);
    });

    it("should increment a counter", async () => {
      await Promise.all(
        lodash
          .range(100)
          .map(async () =>
            counterService.incrementCounter({ name: "model-name" }),
          ),
      );
      const count = await counterService.incrementCounter({
        name: "model-name",
      });
      expect(count).toBeDefined();
      expect(count).toBe(101);
    });
  });
});
