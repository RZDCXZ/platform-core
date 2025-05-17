import {
  createNamespace,
  createUser,
  CreateUserDto,
  login,
  Namespace,
} from "@haivivi/auth-sdk-ts-fetch";
import { plainToClass } from "class-transformer";

import { PalUser } from "src/user/entities/user.entity";

export const mockUser = async (
  withToken?: boolean,
): Promise<{
  user: PalUser;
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
    ns: namespaceKey,
  };
  const userCreateResp = await createUser({ body: mockUser });
  const user = plainToClass(PalUser, userCreateResp.data);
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
