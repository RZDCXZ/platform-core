import { client } from '@haivivi-platform/pms-sdk-ts';
import { Module } from '@nestjs/common';

import { fetchErrorHanding } from 'src/common';
import { injectFetchToken, settings } from 'src/config';

@Module({
  providers: [
    {
      provide: 'PMS_CLIENT',
      useFactory: async () => {
        client.setConfig({ baseUrl: settings.pms.endpoint });
        client.interceptors.request.use(injectFetchToken());
        client.interceptors.error.use(fetchErrorHanding);
        return client;
      },
    },
  ],
  exports: ['PMS_CLIENT'],
})
export class PmsClientModule {}
