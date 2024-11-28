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
        const pmsInstance = axios.create({
          baseURL: settings.pms.endpoint,
        });
        pmsInstance.interceptors.request.use(injectToken());
        pmsInstance.interceptors.response.use(
          (response) => response,
          axiosErrorHanding,
        );
        return new CoreAPIClient(pmsInstance);
      },
    },
  ],
  exports: ['PMS_CLIENT'],
})
export class PmsClientModule {}
