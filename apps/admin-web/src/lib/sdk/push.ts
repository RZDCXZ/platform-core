import { createClient } from '@hey-api/client-fetch';

import { PUSH_ENDPOINT } from 'src/config';

import { errorHanding, injectFetchToken } from './helper';

const pushClient = createClient({
  baseUrl: PUSH_ENDPOINT.replace(/\/+$/, '') + '/push/v1',
  throwOnError: true,
});

pushClient.interceptors.request.use(injectFetchToken());
pushClient.interceptors.error.use(errorHanding);

export { pushClient };
