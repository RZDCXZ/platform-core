import { client } from '@haivivi-platform/aiot-sdk-ts';
import { Module } from '@nestjs/common';

import { AuthClientModule } from 'src/auth-client';
import { fetchErrorHanding } from 'src/common';
import { injectFetchToken, settings } from 'src/config';

import { AiotClientService } from './aiot-client.service';

@Module({
  imports: [AuthClientModule],
  providers: [
    AiotClientService,
    {
      provide: 'AIOT_CLIENT',
      useFactory: async () => {
        client.setConfig({ baseUrl: settings.aiot.endpoint });
        client.interceptors.request.use(injectFetchToken());
        client.interceptors.error.use(fetchErrorHanding);
        return client;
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
