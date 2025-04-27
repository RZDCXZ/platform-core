import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CreateMarkdownContentDto } from "./dto/create-markdown-content.dto";
import {
  MarkdownContent,
  MarkdownContentSchema,
} from "./entities/markdown-content.entity";
import { MarkdownContentService } from "./markdown-content.service";

const mockMarkdownContent = (mfrName: string): CreateMarkdownContentDto => ({
  name: mfrName,
  content: "<h1>Hello World</h1>",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-markdown-content-test`;

describe("MarkdownContentService", () => {
  let markdownContentService: MarkdownContentService;
  let mongoConnection: Connection;
  let markdownContentModel: Model<MarkdownContent>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    markdownContentModel = mongoConnection.model<MarkdownContent>(
      MarkdownContent.name,
      MarkdownContentSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MarkdownContentService,
        {
          provide: getModelToken(MarkdownContent.name),
          useValue: markdownContentModel,
        },
      ],
    }).compile();

    markdownContentService = module.get<MarkdownContentService>(
      MarkdownContentService,
    );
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
    expect(markdownContentService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createMarkdownContent", () => {
    it("should create a markdown content", async () => {
      const toBeCreated = mockMarkdownContent("markdown-1");
      const markdownContent = await markdownContentService.create(toBeCreated);
      expect(markdownContent).toBeDefined();
      expect(markdownContent).toMatchObject(toBeCreated);
    });
  });

  describe("updateMarkdownContent", () => {
    it("should update a markdown content", async () => {
      const toBeCreated = mockMarkdownContent("markdown-1");
      const markdownContent = await markdownContentService.create(toBeCreated);
      const updateDoc = { content: "<h1>updated manufacture name</h1>" };
      const updated = await markdownContentService.update(
        markdownContent.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listMarkdownContent", () => {
    it("should list markdown content", async () => {
      await markdownContentService.create(mockMarkdownContent("markdown-1"));
      await markdownContentService.create(mockMarkdownContent("markdown-2"));
      await markdownContentService.create(mockMarkdownContent("markdown-3"));
      const markdownContents = await markdownContentService.list({});
      expect(markdownContents).toBeDefined();
      expect(markdownContents).toHaveLength(3);
    });
  });

  describe("countMarkdownContent", () => {
    it("should count markdown content", async () => {
      await markdownContentService.create(mockMarkdownContent("markdown-1"));
      await markdownContentService.create(mockMarkdownContent("markdown-2"));
      await markdownContentService.create(mockMarkdownContent("markdown-3"));
      const count = await markdownContentService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getMarkdownContent", () => {
    it("should get a markdown content", async () => {
      const toBeCreated = mockMarkdownContent("markdown-1");
      const markdownContent = await markdownContentService.create(toBeCreated);
      const found = await markdownContentService.get(markdownContent.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteMarkdownContent", () => {
    it("should delete a markdown content", async () => {
      const toBeCreated = mockMarkdownContent("markdown-1");
      const markdownContent = await markdownContentService.create(toBeCreated);
      const deleted = await markdownContentService.delete(markdownContent.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});
