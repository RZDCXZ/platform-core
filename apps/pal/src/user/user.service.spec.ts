import {
  getUser,
  createUser,
  listUsers,
  updateUser,
  deleteUser,
} from "@haivivi/auth-sdk-ts-fetch";
import { Test, TestingModule } from "@nestjs/testing";

import { settings } from "src/config";

import { CreatePalUserDto } from "./dto/create-user.dto";
import { UserService } from "./user.service";

const mockUser: CreatePalUserDto = {
  email: "aaa@aa.com",
  name: "kitty",
  password: "123456",
  username: "kitty",
  ns: settings.init.namespace.key,
};

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  createUser: jest.fn(),
  getUser: jest.fn(),
  listUsers: jest.fn(),
  updateUser: jest.fn(),
  deleteUser: jest.fn(),
}));

describe("UserService", () => {
  let service: UserService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserService],
    }).compile();

    service = module.get<UserService>(UserService);

    (createUser as jest.Mock).mockResolvedValue({
      data: {
        id: "xxxx",
        ns: settings.init.namespace.key,
        ...mockUser,
      },
    });
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: "xxxx",
        ns: settings.init.namespace.key,
        ...mockUser,
      },
    });
    const headers = new Headers();
    headers.set("x-total-count", "3");
    (listUsers as jest.Mock).mockResolvedValue({
      data: [
        {
          id: "xxxx",
          ns: settings.init.namespace.key,
          ...mockUser,
        },
      ],
      response: {
        headers,
      } as unknown as Response,
    });
    (updateUser as jest.Mock).mockResolvedValue({
      data: {
        id: "xxxx",
        ns: settings.init.namespace.key,
        ...mockUser,
        name: "updated name",
      },
    });
    (deleteUser as jest.Mock).mockResolvedValue({});
  });

  describe("createUser", () => {
    it("should create a user", async () => {
      const user = await service.create(mockUser);
      expect(user).toBeDefined();
      expect(user).toMatchObject({
        ns: settings.init.namespace.key,
        ...mockUser,
      });
    });
  });

  describe("listUser", () => {
    it("should list users", async () => {
      await service.create(mockUser);
      const usersResult = await service.list({ _count: true });
      expect(usersResult).toBeDefined();
      expect(usersResult.list).toHaveLength(1);
      expect(usersResult.count).toBe(3);
    });
  });

  describe("updateUser", () => {
    it("should update a user", async () => {
      const user = await service.create(mockUser);
      const updateDoc = { name: "updated name" };
      const updated = await service.update(user.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("deleteUser", () => {
    it("should delete a user", async () => {
      const user = await service.create(mockUser);
      expect(async () => await service.delete(user.id)).not.toThrow();
    });
  });

  describe("getUser", () => {
    it("should get a user", async () => {
      const user = await service.create(mockUser);
      const found = await service.get(user.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(mockUser);
    });
  });
});
