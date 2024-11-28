import { CoreAPIClient, ListUsersRequest } from '@haivivi/auth-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';

import { settings } from 'src/config';

import { CreatePalUserDto } from './dto/create-user.dto';
import { ListPalUserQuery } from './dto/list-user.dto';
import { UpdatePalUserDto } from './dto/update-user.dto';
import { PalUser } from './entities/user.entity';

export type ListUserResult = {
  list: PalUser[];
  count: number;
};

@Injectable()
export class UserService {
  constructor(
    @Inject('AUTH_CLIENT') private readonly authClient: CoreAPIClient,
  ) {}

  async create(createDto: CreatePalUserDto): Promise<PalUser> {
    const { lastSeenAt, ...rest } = createDto;
    const res = await this.authClient.createUser({
      body: {
        ...rest,
        ns: settings.init.namespace.key,
        ...(lastSeenAt && { lastSeenAt: lastSeenAt.toISOString() }),
      },
    });
    return plainToClass(PalUser, res.data);
  }

  async list(query: ListPalUserQuery): Promise<ListUserResult> {
    const res = await this.authClient.listUsers({
      ...query,
      ns_scope: [settings.init.namespace.key],
    } as ListUsersRequest);
    const list = res.data.map((user) => plainToClass(PalUser, user));
    const count = res.headers['x-total-count'];
    return { list, count };
  }

  async get(id: string): Promise<PalUser> {
    const res = await this.authClient.getUser({
      userId: id,
    });
    return plainToClass(PalUser, res.data);
  }

  async update(id: string, updateDto: UpdatePalUserDto): Promise<PalUser> {
    const { lastSeenAt, ...rest } = updateDto;
    const res = await this.authClient.updateUser({
      userId: id,
      body: {
        ...rest,
        ...(lastSeenAt && { lastSeenAt: lastSeenAt.toISOString() }),
      },
    });
    return plainToClass(PalUser, res.data);
  }

  delete(id: string) {
    return this.authClient.deleteUser({
      userId: id,
    });
  }
}
