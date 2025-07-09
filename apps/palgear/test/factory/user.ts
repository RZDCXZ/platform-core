import {
  createNamespace,
  createUser,
  CreateUserDto,
  login,
  Namespace,
} from "@haivivi/auth-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { UserBaseDoc } from "@repo/shared-module/user/entities/user.entity";
import { plainToClass } from "class-transformer";

import { MongoEntity } from "src/mongo";

export class User extends IntersectionType(UserBaseDoc, MongoEntity) {}

export const mockUser = async (
  withToken?: boolean,
): Promise<{
  user: User;
  namespace: Namespace;
  token?: string;
  key?: string;
}> => {
  const namespaceKey = `mock-ns-${Math.random().toString(36).substring(4)}`;
  const namespace = (
    await createNamespace({
      body: {
        name: "test",
        key: namespaceKey,
      },
    })
  )?.data;

  const mockUser: CreateUserDto = {
    username: `mock-${Math.random().toString(36).substring(4)}`,
    password: "Hai12345",
    roles: ["sys:service"],
    ns: namespaceKey,
  };
  const userCreateResp = await createUser({ body: mockUser });
  const user = plainToClass(User, userCreateResp.data);
  if (!withToken) {
    return {
      user,
      namespace,
    };
  }
  const loginResp = await login({
    body: {
      login: mockUser.username,
      password: mockUser.password,
      scope: namespaceKey,
    },
  });
  return {
    user,
    token: loginResp.data.token,
    namespace,
    key: loginResp.data.key,
  };
};
