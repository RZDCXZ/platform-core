import * as pal from '@haivivi/pal-sdk-ts-fetch';

import { settings } from 'src/config';
import { errorHanding } from './helper';
import { injectFetchToken } from './server-token';

pal.client.setConfig({
  baseUrl: settings.pal.endpoint.replace(/\/+$/, ''),
  throwOnError: true,
});

pal.client.interceptors.request.use(injectFetchToken());
pal.client.interceptors.error.use(errorHanding);

export { pal };
