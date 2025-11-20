import {
  createGearSignToken,
  getProjectGear,
  updateProjectGear,
} from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { BadRequestException } from "@nestjs/common";
import { EventEmitter2, EventEmitterModule } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { VirtualDeviceChatMode } from "@repo/shared-module/virtual-device/dto/change-chat-mode";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { Album, AlbumSchema } from "src/album";
import { CharacterService } from "src/character";
import { settings } from "src/config";
import {
  EVENT_VIRTUAL_DEVICE_CREATED,
  EVENT_VIRTUAL_DEVICE_DELETED,
  EVENT_VIRTUAL_DEVICE_UPDATED,
} from "src/config/constants";
import { DeviceLogService } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { MqttService } from "src/mqtt/mqtt.service";
import { OrderService } from "src/order";
import { PlanService } from "src/plan";
import { Playlist, PlaylistSchema } from "src/playlist";
import {
  PresetPrompt,
  PresetPromptSchema,
  PresetPromptService,
} from "src/preset-prompt";
import { UserService } from "src/user";

import { CreateVirtualDeviceDto } from "./dto/create-virtual-device.dto";
import { UpdateVirtualDeviceEpithetDto } from "./dto/update-epithet.dto";
import { UpdateVirtualDeviceJungTheoryDto } from "./dto/update-jung-theory.dto";
import { UpdateVirtualDeviceMiTheoryDto } from "./dto/update-mi-theory.dto";
import {
  FamilyMemberRelationship,
  VirtualDevice,
  VirtualDeviceSchema,
} from "./entities/virtual-device.entity";
import {
  VirtualDeviceCreatedEvent,
  VirtualDeviceDeletedEvent,
  VirtualDeviceUpdatedEvent,
} from "./virtual-device.events";
import { VirtualDeviceListener } from "./virtual-device.listener";
import { VirtualDeviceService } from "./virtual-device.service";

const mockVirtualDevice = (): CreateVirtualDeviceDto => ({
  uid: "1234",
  name: "kitty",
  avatar: "kitty",
  child: {},
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-virtual-device-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));
jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
  updateProjectGear: jest.fn(),
  createGearSignToken: jest.fn(),
}));

describe("VirtualDeviceService", () => {
  let virtualDeviceService: VirtualDeviceService;
  let presetPromptService: PresetPromptService;
  let virtualDeviceListener: VirtualDeviceListener;
  let mongoConnection: Connection;
  let virtualDeviceModel: Model<VirtualDevice>;
  let presetPromptModel: Model<PresetPrompt>;
  let eventEmitter: EventEmitter2;
  let playlistModel: Model<Playlist>;
  let albumModel: Model<Album>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;

    virtualDeviceModel = mongoConnection.model<VirtualDevice>(
      VirtualDevice.name,
      VirtualDeviceSchema,
    );

    presetPromptModel = mongoConnection.model<PresetPrompt>(
      PresetPrompt.name,
      PresetPromptSchema,
    );

    playlistModel = mongoConnection.model<Playlist>(
      Playlist.name,
      PlaylistSchema,
    );

    albumModel = mongoConnection.model<Album>(Album.name, AlbumSchema);

    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        VirtualDeviceService,
        VirtualDeviceListener,
        {
          provide: getModelToken(VirtualDevice.name),
          useValue: virtualDeviceModel,
        },
        PresetPromptService,
        {
          provide: getModelToken(PresetPrompt.name),
          useValue: presetPromptModel,
        },
        {
          provide: getModelToken(Playlist.name),
          useValue: playlistModel,
        },
        {
          provide: getModelToken(Album.name),
          useValue: albumModel,
        },
        {
          provide: DeviceLogService,
          useValue: {},
        },
        {
          provide: DeviceLogInterceptor,
          useValue: {},
        },
        {
          provide: CharacterService,
          useValue: {},
        },
        {
          provide: PlanService,
          useValue: {},
        },
        {
          provide: OrderService,
          useValue: {},
        },
        {
          provide: "AIOT_CLIENT",
          useValue: {},
        },
        UserService,
        {
          provide: "MQTT_CLIENT",
          useValue: {
            emit: jest.fn(),
          },
        },
        {
          provide: MqttService,
          useValue: {
            publish: jest.fn(),
          },
        },
      ],
    }).compile();

    await module.init();

    virtualDeviceService =
      module.get<VirtualDeviceService>(VirtualDeviceService);
    presetPromptService = module.get<PresetPromptService>(PresetPromptService);
    virtualDeviceListener = module.get<VirtualDeviceListener>(
      VirtualDeviceListener,
    );
    eventEmitter = module.get<EventEmitter2>(EventEmitter2);
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: "1234",
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });

    (getProjectGear as jest.Mock).mockResolvedValue({
      data: {
        id: "gear-id",
        sn: "gear-sn",
      },
    });

    (updateProjectGear as jest.Mock).mockResolvedValue({});

    (createGearSignToken as jest.Mock).mockResolvedValue({
      data: {
        keyId: "gear-id",
        key: "gear-key",
        token: "gear-token",
        expiryUnixSec: 10,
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
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(virtualDeviceService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createVirtualDevice", () => {
    it("should create a virtual device and trigger event handler", async () => {
      const toBeCreated = mockVirtualDevice();

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleCreatedSpy = jest.spyOn(
        virtualDeviceListener,
        "handleVirtualDeviceCreatedEvent",
      );

      const virtualDevice = await virtualDeviceService.create(toBeCreated);

      expect(virtualDevice).toBeDefined();
      expect(virtualDevice).toMatchObject(toBeCreated);
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_VIRTUAL_DEVICE_CREATED,
        expect.any(VirtualDeviceCreatedEvent),
      );
      expect(handleCreatedSpy).toHaveBeenCalledWith(
        expect.any(VirtualDeviceCreatedEvent),
      );
    });

    it("should create a virtual device with prompt", async () => {
      const prompt = await presetPromptService.create({
        title: "prompt",
        prompt: "prompt",
      });
      const toBeCreated = mockVirtualDevice();
      toBeCreated.presetPromptIds = [prompt.id];
      const virtualDevice = await virtualDeviceService.create(toBeCreated);
      expect(virtualDevice).toBeDefined();
      expect(virtualDevice.presetPrompts[0]).toMatchObject(prompt.toJSON());
    });
  });

  describe("countVirtualDevices", () => {
    it("should count virtual devices", async () => {
      await virtualDeviceService.create(mockVirtualDevice());
      await virtualDeviceService.create(mockVirtualDevice());
      await virtualDeviceService.create(mockVirtualDevice());
      const count = await virtualDeviceService.count({});
      expect(count).toBeDefined();
      expect(count).toEqual(3);
    });
  });

  describe("listVirtualDevices", () => {
    it("should list virtual devices", async () => {
      const v1 = await virtualDeviceService.create(mockVirtualDevice());
      const v2 = await virtualDeviceService.create(mockVirtualDevice());
      const virtualDevices = await virtualDeviceService.list({});
      expect(virtualDevices).toMatchObject([v1.toJSON(), v2.toJSON()]);
    });
  });

  describe("getVirtualDevice", () => {
    it("should get virtual device", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      expect(virtualDevice).toBeDefined();

      const found = await virtualDeviceService.get(virtualDevice.id);
      expect(found).toMatchObject(virtualDevice.toJSON());
    });

    it("should get virtual device by device id", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      await virtualDeviceService.bind(virtualDevice.id, {
        gearId: "1234",
        deviceSn: "device sn",
        bindAt: new Date(),
      });
      expect(virtualDevice).toBeDefined();

      const found = await virtualDeviceService.getByGearId("1234");
      expect(found.id).toBe(virtualDevice.id);
    });

    it("should get virtual device by id or digitalId with MongoDB ObjectId", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      expect(virtualDevice).toBeDefined();

      const found = await virtualDeviceService.getByIdOrDigitalId(
        virtualDevice.id,
      );
      expect(found).toMatchObject(virtualDevice.toJSON());
    });

    it("should get virtual device by id or digitalId with digitalId search criteria", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      expect(virtualDevice).toBeDefined();
      expect(virtualDevice.digitalId).toBeDefined();

      const found = await virtualDeviceService.getByIdOrDigitalId(
        `digitalId:${virtualDevice.digitalId}`,
      );
      expect(found).toMatchObject(virtualDevice.toJSON());
      expect(found.id).toBe(virtualDevice.id);
    });

    it("should return null when virtual device not found by id or digitalId", async () => {
      const notFoundById = await virtualDeviceService.getByIdOrDigitalId(
        "507f1f77bcf86cd799439011",
      );
      expect(notFoundById).toBeNull();

      const notFoundByDigitalId =
        await virtualDeviceService.getByIdOrDigitalId("digitalId:99999999");
      expect(notFoundByDigitalId).toBeNull();
    });

    it("should return null when search criteria format is invalid", async () => {
      const invalidFormat = await virtualDeviceService.getByIdOrDigitalId(
        "invalid:format:multiple:colons",
      );
      expect(invalidFormat).toBeNull();
    });
  });

  describe("updateVirtualDevice", () => {
    it("should update virtual device and trigger event handler", async () => {
      const toBeUpdated =
        await virtualDeviceService.create(mockVirtualDevice());
      const updateDoc = { name: "updated" };

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleUpdatedSpy = jest.spyOn(
        virtualDeviceListener,
        "handleVirtualDeviceUpdatedEvent",
      );

      const updated = await virtualDeviceService.update(
        toBeUpdated.id,
        updateDoc,
      );
      expect(updated).toMatchObject(updateDoc);

      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_VIRTUAL_DEVICE_UPDATED,
        expect.any(VirtualDeviceUpdatedEvent),
      );
      expect(handleUpdatedSpy).toHaveBeenCalledWith(
        expect.any(VirtualDeviceUpdatedEvent),
      );
    });

    it("should update virtual device mi theory", async () => {
      const miTheoryDto: UpdateVirtualDeviceMiTheoryDto = {
        linguistic: 1,
        logical: 2,
        spatial: 3,
        kinesthetic: 4,
        musical: 5,
        interpersonal: 6,
        introspective: 7,
        naturalistic: 8,
        existential: 9,
        calculationState: "test",
      };
      const toBeUpdated =
        await virtualDeviceService.create(mockVirtualDevice());
      const updated = await virtualDeviceService.updateMiTheory(
        toBeUpdated.id,
        miTheoryDto,
      );
      expect(updated).toMatchObject({ miTheory: miTheoryDto });
    });

    it("should update virtual device jung theory", async () => {
      const jungTheoryDto: UpdateVirtualDeviceJungTheoryDto = {
        extraThinking: 1,
        introThinking: 1,
        extraFeeling: 0,
        introFeeling: 0,
        extraSensing: 1,
        introSensing: 1,
        extraIntuition: 0,
        introIntuition: 0,
        calculationState: "test",
      };
      const toBeUpdated =
        await virtualDeviceService.create(mockVirtualDevice());
      const updated = await virtualDeviceService.updateJungTheory(
        toBeUpdated.id,
        jungTheoryDto,
      );
      expect(updated).toMatchObject({ jungTheory: jungTheoryDto });
    });

    it("should update virtual device epithet", async () => {
      const epithetDto: UpdateVirtualDeviceEpithetDto = {
        title: "title",
        description: "description",
        calculationState: "test",
      };
      const toBeUpdated =
        await virtualDeviceService.create(mockVirtualDevice());
      const updated = await virtualDeviceService.updateEpithet(
        toBeUpdated.id,
        epithetDto,
      );
      expect(updated).toMatchObject({ epithet: epithetDto });
    });
  });

  describe("bindVirtualDevice", () => {
    it("should bind virtual device with device info", async () => {
      const bindDto = {
        gearId: "1234",
        deviceSn: "device sn",
        bindAt: new Date(),
      };
      const bindedVd = await virtualDeviceService.create({
        ...mockVirtualDevice(),
        ...bindDto,
      });

      const toBeUpdated =
        await virtualDeviceService.create(mockVirtualDevice());
      const { bind: updated } = await virtualDeviceService.bind(
        toBeUpdated.id,
        bindDto,
      );
      expect(updated).toMatchObject(bindDto);

      const unbindedVd = await virtualDeviceService.get(bindedVd.id);
      expect(unbindedVd.gearId).toBe(null);
      expect(unbindedVd.deviceSn).toBe(null);
      expect(unbindedVd.bindAt).toBeNull();
    });
  });

  describe("unbindVirtualDevice", () => {
    it("should unbind virtual device", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      await virtualDeviceService.bind(virtualDevice.id, {
        gearId: "1234",
        deviceSn: "device sn",
        bindAt: new Date(),
      });

      const updated = await virtualDeviceService.unbind(virtualDevice.id);
      expect(updated).toMatchObject({
        gearId: null,
        deviceSn: null,
        bindAt: null,
      });
    });
  });

  describe("deleteVirtualDevice", () => {
    it("should delete virtual device and trigger event handler", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleDeletedSpy = jest.spyOn(
        virtualDeviceListener,
        "handleVirtualDeviceDeletedEvent",
      );

      await virtualDeviceService.delete(virtualDevice.id);
      const found = await virtualDeviceService.get(virtualDevice.id);
      expect(found).toEqual(null);

      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_VIRTUAL_DEVICE_DELETED,
        expect.any(VirtualDeviceDeletedEvent),
      );
      expect(handleDeletedSpy).toHaveBeenCalledWith(
        expect.any(VirtualDeviceDeletedEvent),
      );
    });
  });

  describe("addFamilyMember", () => {
    it("should add a family member", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      const familyMember = await virtualDeviceService.addFamilyMember(
        virtualDevice.id,
        {
          phone: "xxxxxx",
          uid: "1234",
        },
      );
      expect(familyMember).toBeDefined();
      expect(familyMember.updateAt).toBeDefined();
    });
  });

  describe("updateFamilyMember", () => {
    it("should update a family member", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      const familyMember = await virtualDeviceService.addFamilyMember(
        virtualDevice.id,
        {
          phone: "xxxxxx",
          relationship: FamilyMemberRelationship.BROTHER,
          uid: "1234",
        },
      );
      const updated = await virtualDeviceService.updateFamilyMember(
        virtualDevice.id,
        familyMember.id,
        {
          relationship: FamilyMemberRelationship.SISTER,
        },
      );
      expect(updated.id).toBe(familyMember.id);
      expect(updated.relationship).toBe(FamilyMemberRelationship.SISTER);
    });
  });

  describe("deleteFamilyMember", () => {
    it("should delete a family member", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      const familyMember = await virtualDeviceService.addFamilyMember(
        virtualDevice.id,
        {
          phone: "xxxxxx",
          relationship: FamilyMemberRelationship.BROTHER,
          uid: "1234",
        },
      );
      await virtualDeviceService.deleteFamilyMember(
        virtualDevice.id,
        familyMember.id,
      );
      const virtualDeviceAfterDelete = await virtualDeviceService.get(
        virtualDevice.id,
      );
      const found = virtualDeviceAfterDelete.familyMembers.find(
        (item) => item.id == familyMember.id,
      );
      expect(found).toBeUndefined();
    });
  });

  describe("updateChatStatistics", () => {
    it("should increase chatMilliSec and chatCount", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      expect(virtualDevice.chatMilliSec).toBe(0);
      expect(virtualDevice.chatCount).toBe(0);

      await virtualDeviceService.updateChatStatistics(virtualDevice.id, 10);
      const vdAfterUpdate = await virtualDeviceService.get(virtualDevice.id);
      expect(vdAfterUpdate.chatMilliSec).toBe(10);
      expect(vdAfterUpdate.chatCount).toBe(1);

      await virtualDeviceService.updateChatStatistics(virtualDevice.id, 234);
      const vdAfterUpdate1 = await virtualDeviceService.get(virtualDevice.id);
      expect(vdAfterUpdate1.chatMilliSec).toBe(244);
      expect(vdAfterUpdate1.chatCount).toBe(2);
    });
  });

  describe("changeChatType", () => {
    it("should change chat type to chat topic", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      const chatTopicId = new ObjectId().toString();
      const changed = await virtualDeviceService.changeChatMode(
        virtualDevice.id,
        {
          chatMode: VirtualDeviceChatMode.CHAT_TOPIC,
          id: chatTopicId,
        },
      );
      expect(changed.chatTopicId).toBe(chatTopicId);
      expect(changed.podId).toBeNull();
      expect(changed.podcastId).toBeNull();
      expect(changed.playlistId).toBeNull();
    });

    it("should reset chat type", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      const changed = await virtualDeviceService.changeChatMode(
        virtualDevice.id,
        {
          chatMode: VirtualDeviceChatMode.CHAT_TOPIC,
          id: null,
        },
      );
      expect(changed.chatTopicId).toBeNull();
      expect(changed.podId).toBeNull();
      expect(changed.podcastId).toBeNull();
      expect(changed.playlistId).toBeNull();
    });

    it("should change chat type to pod", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      const podId = new ObjectId().toString();
      const changed = await virtualDeviceService.changeChatMode(
        virtualDevice.id,
        {
          chatMode: VirtualDeviceChatMode.POD,
          id: podId,
        },
      );
      expect(changed.podId).toBe(podId);
      expect(changed.podcastId).toBeNull();
      expect(changed.playlistId).toBeNull();
      expect(changed.chatTopicId).toBeNull();
    });

    it("should throw an error if id is null", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      await expect(
        virtualDeviceService.changeChatMode(virtualDevice.id, {
          chatMode: VirtualDeviceChatMode.POD,
          id: null,
        }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        virtualDeviceService.changeChatMode(virtualDevice.id, {
          chatMode: VirtualDeviceChatMode.PODCAST,
          id: null,
        }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        virtualDeviceService.changeChatMode(virtualDevice.id, {
          chatMode: VirtualDeviceChatMode.ALBUM,
          id: null,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it("should change chat type to podcast", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      const podcastId = new ObjectId().toString();
      const changed = await virtualDeviceService.changeChatMode(
        virtualDevice.id,
        {
          chatMode: VirtualDeviceChatMode.PODCAST,
          id: podcastId,
        },
      );
      expect(changed.podcastId).toBe(podcastId);
      expect(changed.podId).toBeNull();
      expect(changed.chatTopicId).toBeNull();
      expect(changed.playlistId).toBeNull();
    });

    it("should change chat type to album", async () => {
      const virtualDevice =
        await virtualDeviceService.create(mockVirtualDevice());
      const albumId = new ObjectId().toString();
      const changed = await virtualDeviceService.changeChatMode(
        virtualDevice.id,
        {
          chatMode: VirtualDeviceChatMode.ALBUM,
          id: albumId,
        },
      );
      expect(changed.podId).toBeNull();
      expect(changed.podcastId).toBeNull();
      expect(changed.chatTopicId).toBeNull();
      expect(changed.playlistId).toBeDefined();
    });
  });
});
