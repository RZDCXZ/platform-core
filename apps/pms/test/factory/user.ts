import { faker } from '@faker-js/faker';
import {
  createNamespace,
  createUser,
  getNamespace,
  login,
  Namespace,
  User,
} from '@haivivi/auth-sdk-ts-fetch';

const createNamespaceDto = {
  name: 'haivivi',
  key: 'haivivi.com',
};

const createUserDto = {
  username: faker.internet.userName(),
  password: 'hai#S1234',
  name: '管理员',
  ns: 'haivivi.com',
  roles: ['sys:root'],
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
  } catch (error) {}

  const userCreateResp = await createUser({ body: createUserDto });
  const user = userCreateResp.data;
  if (!withToken) {
    return { user, namespace };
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
