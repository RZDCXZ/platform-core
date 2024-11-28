import { CoreAPIClient } from '@haivivi/pal-sdk-ts';
import { Module } from '@nestjs/common';
import axios from 'axios';

import { AuthClientModule } from 'src/auth-client';
import { axiosErrorHanding } from 'src/common';
import { injectToken, settings } from 'src/config';

@Module({
  imports: [AuthClientModule],
  providers: [
    {
      provide: 'PAL_CLIENT',
      useFactory: async () => {
        const palInstance = axios.create({
          baseURL: settings.pal.endpoint,
        });
        palInstance.interceptors.request.use(injectToken());
        palInstance.interceptors.response.use(
          (response) => response,
          axiosErrorHanding,
        );
        return new CoreAPIClient(palInstance);
      },
    },
  ],
  exports: ['PAL_CLIENT'],
})
export class PalClientModule {}
