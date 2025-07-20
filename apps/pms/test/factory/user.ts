import { faker } from "@faker-js/faker";
import {
  createNamespace,
  createUser,
  getNamespace,
  login,
  Namespace,
  User,
} from "@haivivi/auth-sdk-ts-fetch";

const namespaceKey = `mock-ns-${Math.random().toString(36).substring(4)}`;
const createNamespaceDto = {
  name: "haivivi",
  key: namespaceKey,
};

const createUserDto = {
  username: faker.internet.userName(),
  password: "Hai12345",
  name: "管理员",
  ns: namespaceKey,
  roles: ["sys:root"],
};

export const mockUser = async (
  withToken?: boolean,
): Promise<{
  user: User;
  namespace: Namespace;
  token?: string;
  key?: string;
}> => {
  let namespace: Namespace;

  await createNamespace({ body: createNamespaceDto });

  try {
    namespace = (
      await getNamespace({
        path: {
          namespaceIdOrNs: encodeURIComponent(createNamespaceDto.key),
        },
      })
    )?.data;
  } catch (error) {
    // ignore
  }

  const userCreateResp = await createUser({ body: createUserDto });
  const user = userCreateResp.data;
  if (!withToken) {
    return {
      user,
      namespace,
    };
  }
  const loginResp = await login({
    body: {
      login: createUserDto.username,
      password: createUserDto.password,
      scope: createNamespaceDto.key,
    },
  });
  return {
    user,
    token: loginResp.data.token,
    namespace,
    key: loginResp.data.key,
  };
};
