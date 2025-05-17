import {
  createUser,
  deleteUser,
  getUser,
  listUsers,
  ListUsersData,
  updateUser,
} from "@haivivi/auth-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";
import { plainToClass } from "class-transformer";

import { settings } from "src/config";

import { CreatePalUserDto } from "./dto/create-user.dto";
import { ListPalUserQuery } from "./dto/list-user.dto";
import { UpdatePalUserDto } from "./dto/update-user.dto";
import { PalUser } from "./entities/user.entity";

export type ListUserResult = {
  list: PalUser[];
  count?: number;
};

@Injectable()
export class UserService {
  async create(createDto: CreatePalUserDto): Promise<PalUser> {
    const res = await createUser({
      body: {
        ...createDto,
        ns: settings.init.namespace.key,
      },
    });
    return plainToClass(PalUser, res.data);
  }

  async list(query: ListPalUserQuery): Promise<ListUserResult> {
    const res = await listUsers({
      ...query,
      ns_scope: [settings.init.namespace.key],
    } as ListUsersData);
    const list = res.data.map((user) => plainToClass(PalUser, user));
    if (query._count) {
      const count = res.response.headers.get("x-total-count");
      return {
        list,
        count: Number(count),
      };
    }
    return { list };
  }

  async get(id: string): Promise<PalUser> {
    const res = await getUser({
      path: { userId: id },
    });
    return plainToClass(PalUser, res.data);
  }

  async update(id: string, updateDto: UpdatePalUserDto): Promise<PalUser> {
    const res = await updateUser({
      path: {
        userId: id,
      },
      body: updateDto,
    });
    return plainToClass(PalUser, res.data);
  }

  delete(id: string) {
    return deleteUser({
      path: {
        userId: id,
      },
    });
  }
}
