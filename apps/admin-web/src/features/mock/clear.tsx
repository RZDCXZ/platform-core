import axios from 'axios';

import { AIOT_GEAR_SCOPE, MOCK_ENDPOINT, PAL_PROJECT_KEY } from 'src/config';
import { aiot, auth, getToken } from 'src/services';
import { errorHandler, injectToken } from 'src/services/helpers';

export const clearCollections = async () => {
  const mockInstance = axios.create({ baseURL: MOCK_ENDPOINT });
  mockInstance.interceptors.request.use(injectToken(getToken));
  mockInstance.interceptors.response.use(undefined, errorHandler);

  await mockInstance.delete('/mock/v1/mocks/clear');

  // 初始化 pal 在 aiot 的 project
  const projectInfo = {
    name: PAL_PROJECT_KEY,
    key: PAL_PROJECT_KEY,
    desc: PAL_PROJECT_KEY,
  };
  await aiot.upsertProject({ body: projectInfo });

  // 初始化 aiot 在 auth 的 scope
  await auth.createNamespace({
    body: {
      key: AIOT_GEAR_SCOPE,
      name: AIOT_GEAR_SCOPE,
    },
  });
};
