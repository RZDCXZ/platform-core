import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { TunedLLM, TunedLLMSchema, TunedLLMService } from "src/tuned-llm";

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
});
