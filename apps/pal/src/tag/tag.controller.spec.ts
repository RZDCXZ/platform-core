import { Test, TestingModule } from "@nestjs/testing";

import { Tag } from "./entities/tag.entity";
import { TagController } from "./tag.controller";
import { TagService } from "./tag.service";

const mockTag = (name: string): Tag => ({
  id: name,
  name: "Test tag",
  color: "#ffffff",
});

describe("TagController", () => {
  let controller: TagController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TagController],
      providers: [
        {
          provide: TagService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockTag("tag-id")]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockTag("tag-id")),
            get: jest.fn().mockResolvedValue(mockTag("tag-id")),
            update: jest.fn().mockResolvedValue(mockTag("tag-id")),
            upsert: jest.fn().mockResolvedValue(mockTag("tag-id")),
            delete: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    controller = module.get<TagController>(TagController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("createTag", () => {
    it("should create a tag", async () => {
      const toBeCreated = mockTag("tag-id");
      const tag = await controller.create(toBeCreated);
      expect(tag).toBeDefined();
      expect(tag).toMatchObject(toBeCreated);
    });
  });

  describe("listTags", () => {
    it("should list tag", async () => {
      const tags = await controller.list({} as any, response);
      expect(tags).toBeDefined();
      expect(tags).toHaveLength(1);
    });
  });

  describe("updateTag", () => {
    it("should update a tag", async () => {
      const toBeUpdated = mockTag("tag-id");
      const updated = await controller.update("tag-id", toBeUpdated);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(toBeUpdated);
    });
  });

  describe("deleteTag", () => {
    it("should delete a tag", async () => {
      const deleted = await controller.delete("tag-id");
      expect(deleted).toBeUndefined();
    });
  });

  describe("getTag", () => {
    it("should get a tag", async () => {
      const tag = await controller.get("tag-id");
      expect(tag).toBeDefined();
      expect(tag).toMatchObject(mockTag("tag-id"));
    });
  });
});
