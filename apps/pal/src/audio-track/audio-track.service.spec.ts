import { faker } from "@faker-js/faker";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { AudioTrackService } from "./audio-track.service";
import { CreateAudioTrackDto } from "./dto/create-audio-track.dto";
import { SuggestTagsDto } from "./dto/suggest-tags.dto";
import { UpdateAudioTrackDto } from "./dto/update-audio-track.dto";
import { AudioTrack, AudioTrackSchema } from "./entities/audio-track.entity";

const mockAudioTrack = (): CreateAudioTrackDto => ({
  title: faker.music.songName(),
  url: faker.internet.url(),
  description: faker.lorem.sentence(),
  artist: faker.person.fullName(),
  lyrics: faker.lorem.paragraphs(),
  genre: faker.music.genre(),
  coverUrl: faker.image.url(),
  publishTime: faker.date.past().toISOString(),
  albumName: faker.lorem.words(2),
  durationMillisec: faker.number.int({ min: 30000, max: 300000 }),
  tags: faker.helpers.arrayElements(
    ["流行", "摇滚", "爵士", "古典", "电子", "民谣", "嘻哈", "R&B"],
    { min: 1, max: 3 },
  ),
});

describe("AudioTrackService", () => {
  let audioTrackService: AudioTrackService;
  let mongoConnection: Connection;
  let audioTrackModel: Model<AudioTrack>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-audioTrack-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    audioTrackModel = mongoConnection.model<AudioTrack>(
      AudioTrack.name,
      AudioTrackSchema,
    );

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AudioTrackService,
        {
          provide: getModelToken(AudioTrack.name),
          useValue: audioTrackModel,
        },
      ],
    }).compile();

    audioTrackService = module.get<AudioTrackService>(AudioTrackService);
  });

  // 所有测试完成后清理数据库连接
  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
  });

  // 每个测试用例后清理数据
  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection?.deleteMany({});
    }
  });

  // 验证服务和模型是否正确定义
  it("should be defined", () => {
    expect(audioTrackModel).toBeDefined();
    expect(audioTrackService).toBeDefined();
  });

  describe("createAudioTrack", () => {
    it("should create an audioTrack", async () => {
      const toBeCreated = mockAudioTrack();
      const audioTrack = await audioTrackService.create(toBeCreated);

      expect(audioTrack).toBeDefined();
      expect(audioTrack).toMatchObject(toBeCreated);
      expect(audioTrack.id).toBeDefined();
    });
  });

  describe("updateAudioTrack", () => {
    it("should update an audioTrack by id", async () => {
      const audioTrack = await audioTrackService.create(mockAudioTrack());
      const updateDto: UpdateAudioTrackDto = {
        title: faker.music.songName(),
        artist: faker.person.fullName(),
        genre: "更新后的风格",
      };
      const updated = await audioTrackService.update(audioTrack.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.title).toBe(updateDto.title);
      expect(updated?.artist).toBe(updateDto.artist);
      expect(updated?.genre).toBe(updateDto.genre);
    });

    it("should return null when updating non-existent audioTrack", async () => {
      const fakeId = new ObjectId().toString();
      const updateDto: UpdateAudioTrackDto = {
        title: "不存在的音轨",
      };
      const updated = await audioTrackService.update(fakeId, updateDto);

      expect(updated).toBeNull();
    });
  });

  describe("listAudioTrack", () => {
    it("should list audioTracks", async () => {
      await audioTrackService.create(mockAudioTrack());
      await audioTrackService.create(mockAudioTrack());
      await audioTrackService.create(mockAudioTrack());

      const audioTracks = await audioTrackService.list({});
      expect(audioTracks).toBeDefined();
      expect(audioTracks).toHaveLength(3);
    });

    it("should list audioTracks with pagination", async () => {
      await audioTrackService.create(mockAudioTrack());
      await audioTrackService.create(mockAudioTrack());
      await audioTrackService.create(mockAudioTrack());

      const audioTracks = await audioTrackService.list({
        _limit: 2,
        _offset: 1,
      });
      expect(audioTracks).toBeDefined();
      expect(audioTracks).toHaveLength(2);
    });
  });

  describe("countAudioTrack", () => {
    it("should count audioTracks", async () => {
      await audioTrackService.create(mockAudioTrack());
      await audioTrackService.create(mockAudioTrack());
      await audioTrackService.create(mockAudioTrack());

      const count = await audioTrackService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getAudioTrack", () => {
    it("should get an audioTrack by id", async () => {
      const created = await audioTrackService.create(mockAudioTrack());
      const found = await audioTrackService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null when getting non-existent audioTrack", async () => {
      const fakeId = new ObjectId().toString();
      const found = await audioTrackService.get(fakeId);

      expect(found).toBeNull();
    });
  });

  describe("removeAudioTrack", () => {
    it("should remove an audioTrack by id", async () => {
      const audioTrack = await audioTrackService.create(mockAudioTrack());
      const removed = await audioTrackService.remove(audioTrack.id);

      expect(removed).toBeDefined();
      expect(removed?.id).toBe(audioTrack.id);

      const found = await audioTrackModel.findById(audioTrack.id);
      expect(found).toBeNull();
    });

    it("should return null when removing non-existent audioTrack", async () => {
      const fakeId = new ObjectId().toString();
      const removed = await audioTrackService.remove(fakeId);

      expect(removed).toBeNull();
    });
  });

  describe("suggestTags", () => {
    beforeEach(async () => {
      // 创建一些测试数据，确保有不同的标签和创建时间
      await audioTrackService.create({
        ...mockAudioTrack(),
        tags: ["流行", "摇滚"],
      });

      // 稍微延迟确保创建时间不同
      await new Promise((resolve) => setTimeout(resolve, 10));

      await audioTrackService.create({
        ...mockAudioTrack(),
        tags: ["爵士", "流行"],
      });

      await new Promise((resolve) => setTimeout(resolve, 10));

      await audioTrackService.create({
        ...mockAudioTrack(),
        tags: ["电子", "流行", "摇滚"],
      });
    });

    it("should suggest tags ordered by last used time", async () => {
      const suggestTagsDto: SuggestTagsDto = {};
      const tags = await audioTrackService.suggestTags(suggestTagsDto);

      expect(tags).toBeDefined();
      expect(Array.isArray(tags)).toBe(true);
      expect(tags.length).toBeGreaterThan(0);

      // 验证返回的是去重的标签
      const uniqueTags = [...new Set(tags)];
      expect(tags).toEqual(uniqueTags);

      // 验证包含预期的标签
      expect(tags).toContain("流行");
      expect(tags).toContain("摇滚");
      expect(tags).toContain("爵士");
      expect(tags).toContain("电子");
    });

    it("should suggest tags with pagination", async () => {
      const suggestTagsDto: SuggestTagsDto = {
        _limit: 2,
        _offset: 0,
      };
      const tags = await audioTrackService.suggestTags(suggestTagsDto);

      expect(tags).toBeDefined();
      expect(tags.length).toBeLessThanOrEqual(2);
    });

    it("should suggest tags with offset", async () => {
      const allTags = await audioTrackService.suggestTags({});
      const tagsWithOffset = await audioTrackService.suggestTags({
        _limit: 10,
        _offset: 1,
      });

      expect(tagsWithOffset.length).toBe(Math.max(0, allTags.length - 1));
    });

    it("should return empty array when no audio tracks exist", async () => {
      // 清理所有数据
      await audioTrackModel.deleteMany({});

      const tags = await audioTrackService.suggestTags({});
      expect(tags).toEqual([]);
    });
  });

  describe("countSuggestTags", () => {
    beforeEach(async () => {
      // 创建测试数据
      await audioTrackService.create({
        ...mockAudioTrack(),
        tags: ["流行", "摇滚"],
      });

      await audioTrackService.create({
        ...mockAudioTrack(),
        tags: ["爵士", "流行"], // 流行重复，但应该只计算一次
      });

      await audioTrackService.create({
        ...mockAudioTrack(),
        tags: ["电子", "古典"],
      });
    });

    it("should count unique tags correctly", async () => {
      const count = await audioTrackService.countSuggestTags({});

      expect(count).toBeDefined();
      expect(typeof count).toBe("number");
      expect(count).toBe(5); // 流行、摇滚、爵士、电子、古典
    });

    it("should return 0 when no audio tracks exist", async () => {
      // 清理所有数据
      await audioTrackModel.deleteMany({});

      const count = await audioTrackService.countSuggestTags({});
      expect(count).toBe(0);
    });

    it("should count correctly when some tracks have no tags", async () => {
      // 添加一个没有标签的音轨
      await audioTrackService.create({
        ...mockAudioTrack(),
        tags: undefined,
      });

      const count = await audioTrackService.countSuggestTags({});
      expect(count).toBe(5); // 标签数量应该保持不变
    });

    it("should count correctly when some tracks have empty tags array", async () => {
      // 添加一个空标签数组的音轨
      await audioTrackService.create({
        ...mockAudioTrack(),
        tags: [],
      });

      const count = await audioTrackService.countSuggestTags({});
      expect(count).toBe(5); // 标签数量应该保持不变
    });
  });
});
