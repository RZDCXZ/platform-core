import { faker } from '@faker-js/faker';
import { CoreAPIClient, CreateUserDto, Namespace } from '@haivivi/auth-sdk-ts';

import { PalAppUser } from 'src/user/entities/user.entity';

export const mockUser = async (
  authClient: CoreAPIClient,
  withToken?: boolean,
): Promise<{
  user: PalAppUser;
  namespace: Namespace;
  token?: string;
  key?: string;
}> => {
  const namespaceKey = `mock-ns-${Math.random().toString(36).substring(4)}`;
  const namespace = (
    await authClient.createNamespace({
      body: {
        name: 'test',
        key: namespaceKey,
      },
    })
  )?.data;

  const mockUser: CreateUserDto = {
    username: faker.internet.userName(),
    password: 'Hai12345',
    ns: namespace.key,
  };
  const userCreateResp = await authClient.createUser({ body: mockUser });
  const user = PalAppUser.transToInstance(userCreateResp.data);
  if (!withToken) {
    return { user, namespace };
  }
  const loginResp = await authClient.login({
    body: {
      login: mockUser.username,
      password: mockUser.password,
      scope: namespace.key,
    },
  });
  return {
    user,
    token: loginResp.data.token,
    namespace,
    key: loginResp.data.key,
  };
};
