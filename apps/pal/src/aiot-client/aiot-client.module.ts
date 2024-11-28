import { CoreAPIClient } from '@haivivi/aiot-sdk-ts';
import { Module } from '@nestjs/common';
import axios from 'axios';

import { AuthClientModule } from 'src/auth-client';
import { axiosErrorHanding } from 'src/common';
import { injectToken, settings } from 'src/config';

import { AiotClientService } from './aiot-client.service';

@Module({
  imports: [AuthClientModule],
  providers: [
    AiotClientService,
    {
      provide: 'AIOT_CLIENT',
      useFactory: async () => {
        const aiotInstance = axios.create({
          baseURL: settings.aiot.endpoint,
        });
        aiotInstance.interceptors.request.use(injectToken());
        aiotInstance.interceptors.response.use(
          (response) => response,
          axiosErrorHanding,
        );
        return new CoreAPIClient(aiotInstance);
      },
    },
  ],
  exports: ['AIOT_CLIENT'],
})
export class AiotClientModule {
  constructor(private readonly aiotClientService: AiotClientService) {}

  async onModuleInit() {
    await this.aiotClientService.initProject();
  }
}
