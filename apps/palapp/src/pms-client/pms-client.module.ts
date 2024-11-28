import { CoreAPIClient } from '@haivivi/pms-sdk-ts';
import { Module } from '@nestjs/common';
import axios from 'axios';

import { axiosErrorHanding } from 'src/common';
import { injectToken, settings } from 'src/config';

@Module({
  providers: [
    {
      provide: 'PMS_CLIENT',
      useFactory: async () => {
        const palInstance = axios.create({
          baseURL: settings.pms.endpoint,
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
  exports: ['PMS_CLIENT'],
})
export class PmsClientModule {}
