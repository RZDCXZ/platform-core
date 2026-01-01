import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { AccessPolicyService } from "src/access-policy";
import { Album, AlbumSchema, AlbumService } from "src/album";
import { CreateAlbumDto } from "src/album/dto/create-album.dto";
import {
  AudioTrack,
  AudioTrackSchema,
  AudioTrackService,
} from "src/audio-track";
import { settings } from "src/config";
import { Label, LabelSchema } from "src/label/entities/label.entity";
import { UserService } from "src/user";
import { VirtualDevice, VirtualDeviceSchema } from "src/virtual-device";

import { CreatePlaylistDto } from "./dto/create-playlist.dto";
import { Playlist, PlaylistSchema } from "./entities/playlist.entity";
import { PlaylistService } from "./playlist.service";

const mockPlaylist = (
  album: string,
  virtualDevice: string,
): CreatePlaylistDto => ({
  userId: new ObjectId().toString(),
  album,
  virtualDevice,
  audioTrack: new ObjectId().toString(),
});

const mockAlbum = (title: string): CreateAlbumDto => ({
  title,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-playlist-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("PlaylistService", () => {
  let playlistService: PlaylistService;
  let albumService: AlbumService;
  let mongoConnection: Connection;
  let playlistModel: Model<Playlist>;
  let albumModel: Model<Album>;
  let virtualDeviceModel: Model<VirtualDevice>;
  let audioTrackModel: Model<AudioTrack>;
  let labelModel: Model<Label>;
  const audioTrackService = {
    get: jest.fn(),
  };
  const accessPolicyService = {
    list: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
  };

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    playlistModel = mongoConnection.model<Playlist>(
      Playlist.name,
      PlaylistSchema,
    );
    albumModel = mongoConnection.model<Album>(Album.name, AlbumSchema);
    virtualDeviceModel = mongoConnection.model<VirtualDevice>(
      VirtualDevice.name,
      VirtualDeviceSchema,
    );
    audioTrackModel = mongoConnection.model<AudioTrack>(
      AudioTrack.name,
      AudioTrackSchema,
    );
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlaylistService,
        {
          provide: getModelToken(Playlist.name),
          useValue: playlistModel,
        },
        {
          provide: "REDIS_CLIENT",
          useValue: {},
        },
        AlbumService,
        {
          provide: getModelToken(Album.name),
          useValue: albumModel,
        },
        {
          provide: AudioTrackService,
          useValue: audioTrackService,
        },
        {
          provide: AccessPolicyService,
          useValue: accessPolicyService,
        },
        UserService,
        EventEmitter2,
      ],
    }).compile();

    playlistService = module.get<PlaylistService>(PlaylistService);
    albumService = module.get<AlbumService>(AlbumService);

    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });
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
    expect(playlistService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createPlaylist", () => {
    it("should create a playlist", async () => {
      const vdId = new ObjectId().toString();
      const albumId = new ObjectId().toString();
      const toBeCreated = mockPlaylist(albumId, vdId);
      const playlist = await playlistService.create(toBeCreated);
      expect(playlist).toBeDefined();

      // 测试唯一索引
      try {
        await playlistService.create(toBeCreated);
      } catch (error: any) {
        expect(error).toBeDefined();
        expect(error.message).toMatch(/E11000/);
      }
      const toBeCreated2 = mockPlaylist(albumId, new ObjectId().toString());
      const playlist2 = await playlistService.create(toBeCreated2);
      expect(playlist2).toBeDefined();
    });
  });

  describe("updatePlaylist", () => {
    it("should update a playlist", async () => {
      const album1 = await albumService.create(mockAlbum("test-1"));
      const toBeCreated = mockPlaylist(album1.id, new ObjectId().toString());
      const playlist = await playlistService.create(toBeCreated);
      expect(album1.id).toBe(playlist.album.id);
      const album2 = await albumService.create(mockAlbum("test-2"));
      const updated = await playlistService.update(playlist.id, {
        album: album2.id,
      });
      expect(updated.album.id).toBe(album2.id);
    });
  });

  describe("listPlaylist", () => {
    it("should list playlist", async () => {
      await playlistService.create(
        mockPlaylist(new ObjectId().toString(), new ObjectId().toString()),
      );
      await playlistService.create(
        mockPlaylist(new ObjectId().toString(), new ObjectId().toString()),
      );
      await playlistService.create(
        mockPlaylist(new ObjectId().toString(), new ObjectId().toString()),
      );
      const playlists = await playlistService.list({});
      expect(playlists).toBeDefined();
      expect(playlists).toHaveLength(3);
    });
  });

  describe("countPlaylist", () => {
    it("should count playlist", async () => {
      await playlistService.create(
        mockPlaylist(new ObjectId().toString(), new ObjectId().toString()),
      );
      await playlistService.create(
        mockPlaylist(new ObjectId().toString(), new ObjectId().toString()),
      );
      await playlistService.create(
        mockPlaylist(new ObjectId().toString(), new ObjectId().toString()),
      );
      const count = await playlistService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getPlaylist", () => {
    it("should get a playlist", async () => {
      const toBeCreated = mockPlaylist(
        new ObjectId().toString(),
        new ObjectId().toString(),
      );
      const playlist = await playlistService.create(toBeCreated);
      const found = await playlistService.get(playlist.id);
      expect(found).toBeDefined();
    });
  });

  describe("deletePlaylist", () => {
    it("should delete a playlist", async () => {
      const toBeCreated = mockPlaylist(
        new ObjectId().toString(),
        new ObjectId().toString(),
      );
      const playlist = await playlistService.create(toBeCreated);
      const deleted = await playlistService.delete(playlist.id);
      expect(deleted).toBeDefined();
      expect(deleted.id).toBe(playlist.id);
    });
  });
});
