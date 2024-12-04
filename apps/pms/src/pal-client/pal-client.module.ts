import { client } from '@haivivi-platform/pal-sdk-ts';
import { Module } from '@nestjs/common';

import { AuthClientModule } from 'src/auth-client';
import { fetchErrorHanding } from 'src/common';
import { injectFetchToken, settings } from 'src/config';

@Module({
  imports: [AuthClientModule],
  providers: [
    {
      provide: 'PAL_CLIENT',
      useFactory: async () => {
        client.setConfig({ baseUrl: settings.pal.endpoint });
        client.interceptors.request.use(injectFetchToken());
        client.interceptors.error.use(fetchErrorHanding);
        return client;
      },
    },
  ],
  exports: ['PAL_CLIENT'],
})
export class PalClientModule {}
