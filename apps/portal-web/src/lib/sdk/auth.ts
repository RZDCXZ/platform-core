import * as auth from '@haivivi/auth-sdk-ts-fetch';

import { settings } from 'src/config';
import { errorHanding } from './helper';
import { injectFetchToken } from './server-token';
auth.client.setConfig({
  baseUrl: settings.auth.endpoint.replace(/\/+$/, ''),
  throwOnError: true,
});

auth.client.interceptors.request.use(injectFetchToken());
auth.client.interceptors.error.use(errorHanding);

export { auth };
