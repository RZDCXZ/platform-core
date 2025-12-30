import { NotFoundException } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { AccessPolicyService, ResourceType, ScopeLevel } from "src/access-policy";
import { AudioTrackService } from "src/audio-track";
import { settings } from "src/config";

import { AlbumService } from "./album.service";
import { CreateAlbumDto } from "./dto/create-album.dto";
import { Album, AlbumSchema } from "./entities/album.entity";
import { Label, LabelSchema } from "../label/entities/label.entity";

const mockAlbum = (title: string): CreateAlbumDto => ({
  title: title,
  description: "Test album description",
  bgColor: "#FFFFFF",
  albumAssets: {
    cover: {
      image: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      mp4: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      gif: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
    },
    background: {
      image: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      mp4: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
      gif: {
        mimeType: "mime_type",
        url: "http://localhost",
        settings: "settings",
      },
    },
  },
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-album-test`;

describe("albumService", () => {
  let albumService: AlbumService;
  let mongoConnection: Connection;
  let albumModel: Model<Album>;
  let labelModel: Model<Label>;
  const audioTrackService = {
    get: jest.fn(),
  };
  const accessPolicyService = {
    list: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
    deleteByScopeAndResource: jest.fn(),
    count: jest.fn(),
  };

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    albumModel = mongoConnection.model<Album>(Album.name, AlbumSchema);
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AlbumService,
        {
          provide: getModelToken(Album.name),
          useValue: albumModel,
        },
        {
          provide: getModelToken(Label.name),
          useValue: labelModel,
        },
        {
          provide: AudioTrackService,
          useValue: audioTrackService,
        },
        {
          provide: AccessPolicyService,
          useValue: accessPolicyService,
        },
      ],
    }).compile();

    await module.init();

    albumService = module.get<AlbumService>(AlbumService);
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
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(albumModel).toBeDefined();
    expect(labelModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createAlbum", () => {
    it("should create a Album", async () => {
      const toBeCreated = mockAlbum("album-title");

      const album = await albumService.create(toBeCreated);
      expect(album).toBeDefined();
      expect(album.toObject()).toMatchObject(toBeCreated);
    });
  });

  describe("updateAlbum", () => {
    it("should update a Album", async () => {
      const toBeCreated = mockAlbum("album-title");
      const album = await albumService.create(toBeCreated);
      const updateDoc = { title: "updated-title" };

      const updated = await albumService.update(album.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated.toObject()).toMatchObject({
        ...toBeCreated,
        ...updateDoc,
      });
    });
  });

  describe("listAlbum", () => {
    it("should list Albums", async () => {
      await albumService.create(mockAlbum("album-title-1"));
      await albumService.create(mockAlbum("album-title-2"));
      await albumService.create(mockAlbum("album-title-3"));
      const albums = await albumService.list({});
      expect(albums).toBeDefined();
      expect(albums).toHaveLength(3);
    });
  });

  describe("countAlbum", () => {
    it("should count Albums", async () => {
      await albumService.create(mockAlbum("album-title-1"));
      await albumService.create(mockAlbum("album-title-2"));
      await albumService.create(mockAlbum("album-title-3"));
      const count = await albumService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getAlbum", () => {
    it("should get a Album", async () => {
      const toBeCreated = mockAlbum("album-title-1");
      const album = await albumService.create(toBeCreated);
      const found = await albumService.get(album.id);
      expect(found).toBeDefined();
      expect(found.toObject()).toMatchObject(toBeCreated);
    });
  });

  describe("deleteAlbum", () => {
    it("should delete a Album", async () => {
      const toBeCreated = mockAlbum("album-title-1");
      const album = await albumService.create(toBeCreated);

      const deleted = await albumService.delete(album.id);
      expect(deleted).toBeDefined();
      expect(deleted.toObject()).toMatchObject(toBeCreated);
    });
  });

  describe("listAlbumTracks", () => {
    it("should list tracks under album", async () => {
      const created = await albumService.create(mockAlbum("album-title"));
      const audioTrack = {
        id: new ObjectId().toString(),
        title: "track-title",
      };
      accessPolicyService.list.mockResolvedValue([
        {
          id: new ObjectId().toString(),
          audioTrack,
        },
      ]);

      const data = await albumService.listTracks(created.id);
      expect(accessPolicyService.list).toHaveBeenCalledWith(
        expect.objectContaining({
          scopes: [`${ScopeLevel.ALBUM}:${created.id}`],
          resourceType: ResourceType.AUDIO_TRACK,
          populate: true,
        }),
      );
      expect(data).toEqual([audioTrack]);
    });

    it("should return empty array when album not found", async () => {
      accessPolicyService.list.mockResolvedValue([]);
      const result = await albumService.listTracks(new ObjectId().toString());
      expect(result).toEqual([]);
    });
  });

  describe("addAlbumTrack", () => {
    it("should create access policy when track not linked", async () => {
      const created = await albumService.create(mockAlbum("album-title"));
      const audioTrackId = new ObjectId().toString();
      const audioTrack = { id: audioTrackId, title: "track-title" };
      audioTrackService.get.mockResolvedValue(audioTrack);
      accessPolicyService.list.mockResolvedValue([]);
      accessPolicyService.create.mockResolvedValue({
        id: new ObjectId().toString(),
        audioTrack,
      });

      const result = await albumService.addTrack(created.id, {
        audioTrackId,
      });

      expect(accessPolicyService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          scopeLevel: ScopeLevel.ALBUM,
          scope: created.id,
          resourceType: ResourceType.AUDIO_TRACK,
          resource: audioTrackId,
          displayOrder: expect.any(Number),
        }),
      );
      expect(result).toEqual(audioTrack);
      // 验证 count 字段增加
      const updatedAlbum = await albumService.get(created.id);
      expect(updatedAlbum.count).toBe(1);
    });

    it("should still call create when already linked (current behavior)", async () => {
      const created = await albumService.create(mockAlbum("album-title"));
      const audioTrackId = new ObjectId().toString();
      const audioTrack = { id: audioTrackId, title: "track-title" };
      audioTrackService.get.mockResolvedValue(audioTrack);
      accessPolicyService.list.mockResolvedValue([{ id: "policy-id" }]);
      accessPolicyService.create.mockResolvedValue({
        id: new ObjectId().toString(),
        audioTrack,
      });

      await albumService.addTrack(created.id, {
        audioTrackId,
      });

      expect(accessPolicyService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          scopeLevel: ScopeLevel.ALBUM,
          scope: created.id,
          resourceType: ResourceType.AUDIO_TRACK,
          resource: audioTrackId,
          displayOrder: expect.any(Number),
        }),
      );
    });
  });

  describe("removeAlbumTrack", () => {
    it("should delete access policy when exists", async () => {
      const created = await albumService.create(mockAlbum("album-title"));
      // 先设置 count 为 1
      await albumModel.findByIdAndUpdate(created.id, { $set: { count: 1 } });
      const audioTrackId = new ObjectId().toString();
      await albumService.removeTrack(created.id, audioTrackId);

      expect(
        accessPolicyService.deleteByScopeAndResource,
      ).toHaveBeenCalledWith(
        ScopeLevel.ALBUM,
        created.id,
        ResourceType.AUDIO_TRACK,
        audioTrackId,
      );
      // 验证 count 字段减少
      const updatedAlbum = await albumService.get(created.id);
      expect(updatedAlbum.count).toBe(0);
    });

    it("should do nothing when policy not found", async () => {
      const created = await albumService.create(mockAlbum("album-title"));
      const audioTrackId = new ObjectId().toString();

      await albumService.removeTrack(created.id, audioTrackId);

      expect(
        accessPolicyService.deleteByScopeAndResource,
      ).toHaveBeenCalledWith(
        ScopeLevel.ALBUM,
        created.id,
        ResourceType.AUDIO_TRACK,
        audioTrackId,
      );
    });
  });
});
