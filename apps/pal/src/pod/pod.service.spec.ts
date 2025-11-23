import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { Playlist, PlaylistSchema } from "src/playlist";
import {
  ApprovalStatus,
  MemberRole,
  MemberStatus,
  PodMember,
  PodMemberSchema,
} from "src/pod-member/entities/pod-member.entity";

import { CharacterService } from "../character";
import { settings } from "../config";
import { OrderService } from "../order";
import { PlanService } from "../plan";
import { PresetPrompt, PresetPromptSchema } from "../preset-prompt";
import { UserService } from "../user";
import {
  VirtualDevice,
  VirtualDeviceSchema,
  VirtualDeviceService,
} from "../virtual-device";
import { CreatePodDto } from "./dto/create-pod.dto";
import { ListPodQuery } from "./dto/list-pod.dto";
import { UpdatePodDto } from "./dto/update-pod.dto";
import { Pod, PodSchema, PodType } from "./entities/pod.entity";
import { PodService } from "./pod.service";

const mockCharacterService = {
  get: jest.fn().mockResolvedValue({
    id: new ObjectId().toString(),
    avatar: "https://picsum.photos/200",
    name: "Test Character",
  }),
};

const mockPod = (ownerId: string): CreatePodDto => ({
  title: "pod title",
  type: PodType.CHAT,
  owner: ownerId,
  settings: { requireApproval: true },
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-pod-test`;

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("PodService", () => {
  let podService: PodService;
  let virtualDeviceService: VirtualDeviceService;
  let mongoConnection: Connection;
  let PodModel: Model<Pod>;
  let virtualDeviceModel: Model<VirtualDevice>;
  let presetPromptModel: Model<PresetPrompt>;
  let PodMemberModel: Model<PodMember>;
  let playlistModel: Model<Playlist>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    PodModel = mongoConnection.model<Pod>(Pod.name, PodSchema);

    virtualDeviceModel = mongoConnection.model<VirtualDevice>(
      VirtualDevice.name,
      VirtualDeviceSchema,
    );

    presetPromptModel = mongoConnection.model<PresetPrompt>(
      PresetPrompt.name,
      PresetPromptSchema,
    );

    PodMemberModel = mongoConnection.model<PodMember>(
      PodMember.name,
      PodMemberSchema,
    );
    playlistModel = mongoConnection.model<Playlist>(
      Playlist.name,
      PlaylistSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        PodService,
        {
          provide: getModelToken(Pod.name),
          useValue: PodModel,
        },
        VirtualDeviceService,
        {
          provide: getModelToken(VirtualDevice.name),
          useValue: virtualDeviceModel,
        },
        {
          provide: getModelToken(PresetPrompt.name),
          useValue: presetPromptModel,
        },
        {
          provide: getModelToken(PodMember.name),
          useValue: PodMemberModel,
        },
        {
          provide: OrderService,
          useValue: {},
        },
        {
          provide: PlanService,
          useValue: {},
        },
        {
          provide: UserService,
          useValue: {
            get: jest.fn().mockResolvedValue({
              id: new ObjectId().toString(),
              scope: "test-scope",
            }),
          },
        },
        {
          provide: CharacterService,
          useValue: mockCharacterService,
        },
        {
          provide: getModelToken(Playlist.name),
          useValue: playlistModel,
        },
      ],
    }).compile();

    podService = module.get<PodService>(PodService);
    virtualDeviceService =
      module.get<VirtualDeviceService>(VirtualDeviceService);

    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });
  });

  afterAll(async () => {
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
    expect(PodModel).toBeDefined();
    expect(virtualDeviceService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  it("should create a pod", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: new ObjectId().toString(),
    });
    const pod = await podService.create(mockPod(virtualDevice.id));
    expect(pod).toBeDefined();
    expect(pod.title).toBe(pod.title);
    expect(pod.digitalId).toHaveLength(8);
  });

  it("should list pods", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: new ObjectId().toString(),
    });
    await podService.create(mockPod(virtualDevice.id));
    await podService.create(mockPod(virtualDevice.id));
    const pods = await podService.list({} as ListPodQuery);
    expect(pods).toHaveLength(2);
  });

  it("should get a pod by id", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: new ObjectId().toString(),
    });
    const pod = await podService.create(mockPod(virtualDevice.id));
    const found = await podService.getByIdOrDigitalld(pod.id);
    expect(found).toBeDefined();
    expect(found.id).toBe(pod.id);
  });

  it("should update a pod", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: new ObjectId().toString(),
    });
    const pod = await podService.create(mockPod(virtualDevice.id));
    const updated = await podService.updateByIdOrDigitalld(pod.id, {
      title: "新名称",
      type: PodType.INTERCOM,
      settings: { requireApproval: false },
    } as UpdatePodDto);
    expect(updated.title).toBe("新名称");
    expect(updated.type).toBe(PodType.INTERCOM);
    expect(updated.settings.requireApproval).toBe(false);
  });

  it("should delete a pod", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: new ObjectId().toString(),
    });
    const pod = await podService.create(mockPod(virtualDevice.id));
    await podService.deleteByIdOrDigitalld(pod.id);
    const found = await PodModel.findById(pod.id);
    expect(found).toBeNull();
  });

  it("should set a owner for a pod", async () => {
    //创建旧owner
    const oldVirtualDevice = await virtualDeviceService.create({
      uid: new ObjectId().toString(),
    });
    //创建Pod
    const pod = await podService.create(mockPod(oldVirtualDevice.id));
    //创建成员Owner
    const podMember = await PodMemberModel.create({
      pod: pod.id,
      virtualDevice: oldVirtualDevice.id,
      role: MemberRole.OWNER,
      status: MemberStatus.JOINED,
      userStatus: ApprovalStatus.APPROVED,
      podStatus: ApprovalStatus.APPROVED,
    });

    //创建新owner
    const newVirtualDevice = await virtualDeviceService.create({
      uid: new ObjectId().toString(),
    });
    //创建成员member
    const newPodMember = await PodMemberModel.create({
      pod: pod.id,
      virtualDevice: newVirtualDevice.id,
      role: MemberRole.MEMBER,
      status: MemberStatus.JOINED,
      userStatus: ApprovalStatus.APPROVED,
      podStatus: ApprovalStatus.APPROVED,
    });
    const newPod = await podService.setOwnerByIdOrDigitalld(
      pod.id,
      newVirtualDevice.id,
    );
    expect(newPod).toBeDefined();
    expect(newPod.owner.id).toBe(newVirtualDevice.id);
  });
});
