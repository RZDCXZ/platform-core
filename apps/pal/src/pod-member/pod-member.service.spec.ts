import { faker } from "@faker-js/faker";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { OrderService } from "src/order";
import { PlanService } from "src/plan";
import { Playlist, PlaylistSchema } from "src/playlist";
import { CreatePodDto } from "src/pod/dto/create-pod.dto";
import { Pod, PodSchema, PodType } from "src/pod/entities/pod.entity";
import { PodService } from "src/pod/pod.service";
import { PresetPrompt, PresetPromptSchema } from "src/preset-prompt";
import { UserService } from "src/user";
import {
  VirtualDevice,
  VirtualDeviceSchema,
  VirtualDeviceService,
} from "src/virtual-device";

import { CharacterService } from "../character";
import { CreatePodMemberDto } from "./dto/create-pod-member.dto";
import {
  ApprovalStatus,
  MemberRole,
  MemberStatus,
  PodMember,
  PodMemberSchema,
} from "./entities/pod-member.entity";
import { PodMemberService } from "./pod-member.service";

const mockPodMember = (
  podId: string,
  virtualDeviceId: string,
  inviterId: string,
): CreatePodMemberDto => ({
  pod: podId,
  virtualDevice: virtualDeviceId,
  inviter: inviterId,
  userStatus: ApprovalStatus.PENDING,
  podStatus: ApprovalStatus.PENDING,
  alias: faker.string.alphanumeric(),
});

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

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-payment-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("PodMemberService", () => {
  let podMemberService: PodMemberService;
  let virtualDeviceService: VirtualDeviceService;
  let podService: PodService;
  let mongoConnection: Connection;
  let virtualDeviceModel: Model<VirtualDevice>;
  let podMemberModel: Model<PodMember>;
  let PodModel: Model<Pod>;
  let presetPromptModel: Model<PresetPrompt>;
  let playlistModel: Model<Playlist>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    podMemberModel = mongoConnection.model<PodMember>(
      PodMember.name,
      PodMemberSchema,
    );
    virtualDeviceModel = mongoConnection.model<VirtualDevice>(
      VirtualDevice.name,
      VirtualDeviceSchema,
    );
    PodModel = mongoConnection.model<Pod>(Pod.name, PodSchema);

    presetPromptModel = mongoConnection.model<PresetPrompt>(
      PresetPrompt.name,
      PresetPromptSchema,
    );

    playlistModel = mongoConnection.model<Playlist>(
      Playlist.name,
      PlaylistSchema,
    );

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [
        PodMemberService,
        {
          provide: getModelToken(PodMember.name),
          useValue: podMemberModel,
        },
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
          useValue: PresetPrompt,
        },
        {
          provide: getModelToken(Playlist.name),
          useValue: playlistModel,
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
      ],
    }).compile();

    podMemberService = module.get<PodMemberService>(PodMemberService);
    virtualDeviceService =
      module.get<VirtualDeviceService>(VirtualDeviceService);
    podService = module.get<PodService>(PodService);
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
    expect(podMemberService).toBeDefined();
    expect(virtualDeviceService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createPodMember", () => {
    it("should create a pod member", async () => {
      //成员虚拟设备
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      //邀请人虚拟设备
      const inviter = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      //创建泡泡屋
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(pod.id, virtualDevice.id, inviter.id);
      const podMember = await podMemberService.create(toBeCreated);
      const {
        pod: podId,
        virtualDevice: virtualDeviceId,
        inviter: inviterId,
        ...rest
      } = toBeCreated;
      expect(podMember).toBeDefined();
      expect(podMember.userStatus).toBe(toBeCreated.userStatus);
      expect(podMember.podStatus).toBe(toBeCreated.podStatus);
      expect(podMember.alias).toBe(toBeCreated.alias);
      expect(podMember.pod.id).toBe(pod.id);
      expect(podMember.virtualDevice.id).toBe(virtualDevice.id);
      expect(podMember.inviter.id).toBe(inviter.id);
    });
  });

  describe("listPodMember", () => {
    it("should list pod members", async () => {
      //虚拟设备
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      //创建泡泡屋
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      await podMemberService.create(toBeCreated);
      await podMemberService.create(toBeCreated);
      const podMembers = await podMemberService.list({});
      expect(podMembers).toBeDefined();
      expect(podMembers).toHaveLength(3);
    });
  });

  describe("countPodMember", () => {
    it("should count pod members", async () => {
      //虚拟设备
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      //创建泡泡屋
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      await podMemberService.create(toBeCreated);
      await podMemberService.create(toBeCreated);
      const count = await podMemberService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getPodMember", () => {
    it("should get a pod member", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      //创建泡泡屋
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);
      const found = await podMemberService.get(podMember.id);
      expect(found).toBeDefined();
      expect(found.id).toBe(podMember.id);
    });
  });

  describe("updatePodMember", () => {
    it("should update a pod member", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      //创建泡泡屋
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);
      const updateDoc = {
        userStatus: ApprovalStatus.APPROVED,
        podStatus: ApprovalStatus.APPROVED,
        role: MemberRole.MEMBER,
        alias: "new alias",
      };
      const updated = await podMemberService.update(podMember.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated.userStatus).toBe(ApprovalStatus.APPROVED);
      expect(updated.podStatus).toBe(ApprovalStatus.APPROVED);
      expect(updated.role).toBe(MemberRole.MEMBER);
      expect(updated.alias).toBe("new alias");
    });
  });

  describe("deletePodMember", () => {
    it("should delete a PodMember", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      //创建泡泡屋
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);
      const deleted = await podMemberService.delete(podMember.id);
      const found = await podMemberService.get(podMember.id);
      expect(deleted).toBeDefined();
      expect(found).toBeNull();
    });
  });

  describe("userApprove", () => {
    it("should approve user invitation successfully", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      // 设置初始状态
      await podMemberService.update(podMember.id, {
        userStatus: ApprovalStatus.PENDING,
        podStatus: ApprovalStatus.PENDING,
        role: MemberRole.MEMBER,
      });

      const approved = await podMemberService.userApprove(podMember.id);

      expect(approved).toBeDefined();
      expect(approved.userStatus).toBe(ApprovalStatus.APPROVED);
      expect(approved.podStatus).toBe(ApprovalStatus.PENDING);
    });

    it("should set status to JOINED when both user and pod are approved", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      // APPROVED
      await podMemberService.update(podMember.id, {
        userStatus: ApprovalStatus.PENDING,
        podStatus: ApprovalStatus.APPROVED,
        role: MemberRole.MEMBER,
      });

      const approved = await podMemberService.userApprove(podMember.id);

      expect(approved.userStatus).toBe(ApprovalStatus.APPROVED);
      expect(approved.podStatus).toBe(ApprovalStatus.APPROVED);
      expect(approved.status).toBe(MemberStatus.JOINED);
      expect(approved.joinAt).toBeDefined();
    });
  });

  describe("userReject", () => {
    it("should reject user invitation successfully", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      const rejected = await podMemberService.userReject(podMember.id);

      expect(rejected).toBeDefined();
      expect(rejected.userStatus).toBe(ApprovalStatus.REJECTED);
      expect(rejected.podStatus).toBe(ApprovalStatus.PENDING);
      expect(rejected.rejectAt).toBeDefined();
    });

    it("should throw error when user status is not PENDING", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      // PENDING
      await podMemberService.update(podMember.id, {
        userStatus: ApprovalStatus.REJECTED,
        podStatus: ApprovalStatus.PENDING,
        role: MemberRole.MEMBER,
      });

      await expect(podMemberService.userReject(podMember.id)).rejects.toThrow();
    });
  });

  describe("podApprove", () => {
    it("should approve pod invitation successfully", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      const approved = await podMemberService.podApprove(podMember.id);

      expect(approved).toBeDefined();
      expect(approved.podStatus).toBe(ApprovalStatus.APPROVED);
      expect(approved.userStatus).toBe(ApprovalStatus.PENDING);
    });

    it("should set status to JOINED when both user and pod are approved", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      // APPROVED
      await podMemberService.update(podMember.id, {
        userStatus: ApprovalStatus.APPROVED,
        podStatus: ApprovalStatus.PENDING,
        role: MemberRole.MEMBER,
      });

      const approved = await podMemberService.podApprove(podMember.id);

      expect(approved.userStatus).toBe(ApprovalStatus.APPROVED);
      expect(approved.podStatus).toBe(ApprovalStatus.APPROVED);
      expect(approved.status).toBe(MemberStatus.JOINED);
      expect(approved.joinAt).toBeDefined();
    });
  });

  describe("podReject", () => {
    it("should reject pod invitation successfully", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      const rejected = await podMemberService.podReject(podMember.id);

      expect(rejected).toBeDefined();
      expect(rejected.podStatus).toBe(ApprovalStatus.REJECTED);
      expect(rejected.userStatus).toBe(ApprovalStatus.PENDING);
      expect(rejected.status).toBe(MemberStatus.NOT_JOINED);
      expect(rejected.rejectAt).toBeDefined();
    });
  });

  describe("handleApproval", () => {
    it("should handle user approval correctly", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      // 先获取成员并验证
      const member = await podMemberService.validateMember(podMember.id);
      member.userStatus = ApprovalStatus.APPROVED;
      const approved = await podMemberService.handleApproval(member);
      expect(approved.userStatus).toBe(ApprovalStatus.APPROVED);
      expect(approved.podStatus).toBe(ApprovalStatus.PENDING);
    });

    it("should handle pod approval correctly", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      // 先获取成员并验证
      const member = await podMemberService.validateMember(podMember.id);
      member.podStatus = ApprovalStatus.APPROVED;
      const approved = await podMemberService.handleApproval(member);

      expect(approved.podStatus).toBe(ApprovalStatus.APPROVED);
      expect(approved.userStatus).toBe(ApprovalStatus.PENDING);
    });

    it("should set status to JOINED when both approvals are given", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      // 先设置pod状态为已批准
      await podMemberModel.findByIdAndUpdate(podMember.id, {
        podStatus: ApprovalStatus.APPROVED,
      });

      // 获取成员并处理用户批准
      const member = await podMemberService.validateMember(podMember.id);
      member.userStatus = ApprovalStatus.APPROVED;
      const approved = await podMemberService.handleApproval(member);
      expect(approved.status).toBe(MemberStatus.JOINED);
      expect(approved.joinAt).toBeDefined();
    });

    it("should set status to NOT_JOINED when any rejection occurs", async () => {
      const virtualDevice = await virtualDeviceService.create({
        uid: new ObjectId().toString(),
      });
      const pod = await podService.create(mockPod(virtualDevice.id));
      const toBeCreated = mockPodMember(
        pod.id,
        virtualDevice.id,
        virtualDevice.id,
      );
      const podMember = await podMemberService.create(toBeCreated);

      // 获取成员并处理用户拒绝
      const member = await podMemberService.validateMember(podMember.id);
      member.userStatus = ApprovalStatus.REJECTED;
      const rejected = await podMemberService.handleApproval(member);

      expect(rejected.status).toBe(MemberStatus.NOT_JOINED);
      expect(rejected.rejectAt).toBeDefined();
    });
  });
});
