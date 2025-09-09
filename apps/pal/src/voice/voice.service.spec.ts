import { EventEmitter2, EventEmitterModule } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import {
  EVENT_VOICE_CREATED,
  EVENT_VOICE_DELETED,
  EVENT_VOICE_UPDATED,
} from "src/config/constants";
import { MqttService } from "src/mqtt/mqtt.service";
import { TtsModel, TtsModelSchema, TtsModelService } from "src/tts-model";

import { CreateVoiceDto } from "./dto/create-voice.dto";
import { Voice, VoiceSchema } from "./entities/voice.entity";
import {
  VoiceCreatedEvent,
  VoiceDeletedEvent,
  VoiceUpdatedEvent,
} from "./voice.events";
import { VoiceListener } from "./voice.listener";
import { VoiceService } from "./voice.service";
import { Label, LabelSchema } from "../label/entities/label.entity";

const mockVoice = (name: string): CreateVoiceDto => ({
  name: name,
  voicer: "Test voicer",
  ttsModelId: new ObjectId().toString(),
  ttsModelIdBackupId: new ObjectId().toString(),
  parameter: "Test voice parameter",
  showcase: "Test voice showcase",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-voice-test`;

describe("voiceService", () => {
  let voiceService: VoiceService;
  let ttsModelService: TtsModelService;
  let mongoConnection: Connection;
  let voiceModel: Model<Voice>;
  let ttsModelModel: Model<TtsModel>;
  let labelModel: Model<Label>;

  let eventEmitter: EventEmitter2;
  let voiceListener: VoiceListener;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    voiceModel = mongoConnection.model<Voice>(Voice.name, VoiceSchema);

    ttsModelModel = mongoConnection.model<TtsModel>(
      TtsModel.name,
      TtsModelSchema,
    );
    labelModel = mongoConnection.model<Label>(Label.name, LabelSchema);

    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        VoiceService,
        VoiceListener,
        {
          provide: getModelToken(Voice.name),
          useValue: voiceModel,
        },
        TtsModelService,
        {
          provide: getModelToken(TtsModel.name),
          useValue: ttsModelModel,
        },
        {
          provide: getModelToken(Label.name),
          useValue: labelModel,
        },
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

    voiceService = module.get<VoiceService>(VoiceService);
    ttsModelService = module.get<TtsModelService>(TtsModelService);
    voiceListener = module.get<VoiceListener>(VoiceListener);
    eventEmitter = module.get<EventEmitter2>(EventEmitter2);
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
    expect(voiceModel).toBeDefined();
    expect(labelModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createVoice", () => {
    it("should create a Voice and trigger event handler", async () => {
      const toBeCreated = mockVoice("voice-name");

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleCreatedSpy = jest.spyOn(
        voiceListener,
        "handleVoiceCreatedEvent",
      );

      const voice = await voiceService.create(toBeCreated);
      expect(voice).toBeDefined();
      const { ttsModelId, ttsModelIdBackupId, ...rest } = toBeCreated;
      expect(voice).toMatchObject({
        ...rest,
        ttsModel: await ttsModelService.get(ttsModelId),
        ttsModelIdBackup: await ttsModelService.get(ttsModelIdBackupId),
      });
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_VOICE_CREATED,
        expect.any(VoiceCreatedEvent),
      );
      expect(handleCreatedSpy).toHaveBeenCalledWith(
        expect.any(VoiceCreatedEvent),
      );
    });
  });

  describe("updateVoice", () => {
    it("should update a Voice and trigger event handler", async () => {
      const toBeCreated = mockVoice("voice-name");
      const voice = await voiceService.create(toBeCreated);
      const updateDoc = { name: "updated name" };

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleUpdatedSpy = jest.spyOn(
        voiceListener,
        "handleVoiceUpdatedEvent",
      );

      const updated = await voiceService.update(voice.id, updateDoc);
      expect(updated).toBeDefined();
      const { ttsModelId, ttsModelIdBackupId, ...rest } = toBeCreated;
      expect(updated).toMatchObject({
        ...rest,
        ttsModel: await ttsModelService.get(ttsModelId),
        ttsModelIdBackup: await ttsModelService.get(ttsModelIdBackupId),
        ...updateDoc,
      });
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_VOICE_UPDATED,
        expect.any(VoiceUpdatedEvent),
      );
      expect(handleUpdatedSpy).toHaveBeenCalledWith(
        expect.any(VoiceUpdatedEvent),
      );
    });
  });

  describe("listVoice", () => {
    it("should list Voices", async () => {
      await voiceService.create(mockVoice("voice-name-1"));
      await voiceService.create(mockVoice("voice-name-2"));
      await voiceService.create(mockVoice("voice-name-3"));
      const voices = await voiceService.list({});
      expect(voices).toBeDefined();
      expect(voices).toHaveLength(3);
    });
  });

  describe("countVoice", () => {
    it("should count Voices", async () => {
      await voiceService.create(mockVoice("voice-name-1"));
      await voiceService.create(mockVoice("voice-name-2"));
      await voiceService.create(mockVoice("voice-name-3"));
      const count = await voiceService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getVoice", () => {
    it("should get a Voice", async () => {
      const toBeCreated = mockVoice("voice-name-1");
      const voice = await voiceService.create(toBeCreated);
      const found = await voiceService.get(voice.id);
      expect(found).toBeDefined();
      const { ttsModelId, ttsModelIdBackupId, ...rest } = toBeCreated;
      expect(found).toMatchObject({
        ...rest,
        ttsModel: await ttsModelService.get(ttsModelId),
        ttsModelIdBackup: await ttsModelService.get(ttsModelIdBackupId),
      });
    });
  });

  describe("deleteVoice", () => {
    it("should delete a Voice and trigger event handler", async () => {
      const toBeCreated = mockVoice("voice-name-1");
      const voice = await voiceService.create(toBeCreated);

      const emitSpy = jest.spyOn(eventEmitter, "emit");
      const handleDeletedSpy = jest.spyOn(
        voiceListener,
        "handleVoiceDeletedEvent",
      );

      const deleted = await voiceService.delete(voice.id);
      expect(deleted).toBeDefined();
      const { ttsModelId, ttsModelIdBackupId, ...rest } = toBeCreated;
      expect(deleted).toMatchObject({
        ...rest,
        ttsModel: await ttsModelService.get(ttsModelId),
        ttsModelIdBackup: await ttsModelService.get(ttsModelIdBackupId),
      });
      expect(emitSpy).toHaveBeenCalledWith(
        EVENT_VOICE_DELETED,
        expect.any(VoiceDeletedEvent),
      );
      expect(handleDeletedSpy).toHaveBeenCalledWith(
        expect.any(VoiceDeletedEvent),
      );
    });
  });
  describe("voiceSwitchTtsModel", () => {
    it("should switch TTS model", async () => {
      const toBeCreated = mockVoice("switchTtsModel");
      const voice = await voiceService.create(toBeCreated);
      const updated = await voiceService.switchTtsModel(voice.id);
      const found = await voiceService.get(voice.id);
      expect(voice.ttsModel).toBe(found.ttsModelIdBackup);
      expect(voice.ttsModelIdBackup).toBe(found.ttsModel);
    });
  });
});
