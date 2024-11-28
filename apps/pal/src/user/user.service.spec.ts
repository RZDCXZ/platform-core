import { Test, TestingModule } from '@nestjs/testing';

import { settings } from 'src/config';

import { CreatePalUserDto } from './dto/create-user.dto';
import { UserService } from './user.service';

const mockUser: CreatePalUserDto = {
  email: 'aaa@aa.com',
  name: 'kitty',
  password: '123456',
  username: 'kitty',
  ns: settings.init.namespace.key,
};

describe('UserService', () => {
  let service: UserService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: 'AUTH_CLIENT',
          useValue: {
            createUser: jest.fn().mockResolvedValue({
              data: {
                id: 'xxxx',
                ns: settings.init.namespace.key,
                ...mockUser,
              },
            }),
            listUsers: jest.fn().mockResolvedValue({
              data: [
                { id: 'xxxx', ns: settings.init.namespace.key, ...mockUser },
              ],
              headers: {
                'x-total-count': 3,
              },
            }),
            getUser: jest.fn().mockResolvedValue({
              data: {
                id: 'xxxx',
                ns: settings.init.namespace.key,
                ...mockUser,
              },
            }),
            updateUser: jest.fn().mockResolvedValue({
              data: {
                id: 'xxxx',
                ns: settings.init.namespace.key,
                ...mockUser,
                name: 'updated name',
              },
            }),
            deleteUser: jest.fn().mockResolvedValue({}),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  describe('createUser', () => {
    it('should create a user', async () => {
      const user = await service.create(mockUser);
      expect(user).toBeDefined();
      expect(user).toMatchObject({
        ns: settings.init.namespace.key,
        ...mockUser,
      });
    });
  });

  describe('listUser', () => {
    it('should list users', async () => {
      await service.create(mockUser);
      const usersResult = await service.list({});
      expect(usersResult).toBeDefined();
      expect(usersResult.list).toHaveLength(1);
      expect(usersResult.count).toBe(3);
    });
  });

  describe('updateUser', () => {
    it('should update a user', async () => {
      const user = await service.create(mockUser);
      const updateDoc = { name: 'updated name' };
      const updated = await service.update(user.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('deleteUser', () => {
    it('should delete a user', async () => {
      const user = await service.create(mockUser);
      expect(async () => await service.delete(user.id)).not.toThrow();
    });
  });

  describe('getUser', () => {
    it('should get a user', async () => {
      const user = await service.create(mockUser);
      const found = await service.get(user.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(mockUser);
    });
  });
});
