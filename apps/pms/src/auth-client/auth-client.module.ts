import { client } from '@haivivi-platform/auth-sdk-ts';
import { Module } from '@nestjs/common';

import { fetchErrorHanding } from 'src/common';
import { injectFetchToken, settings } from 'src/config';

import { AuthClientService } from './auth-client.service';

@Module({
  providers: [
    AuthClientService,
    {
      provide: 'AUTH_CLIENT',
      useFactory: async () => {
        client.setConfig({ baseUrl: settings.auth.endpoint });
        client.interceptors.request.use(injectFetchToken());
        client.interceptors.error.use(fetchErrorHanding);
        return client;
      },
    },
  ],
  exports: ['AUTH_CLIENT'],
})
export class AuthClientModule {
  constructor(private readonly authClientService: AuthClientService) {}

  async onModuleInit() {
    await this.authClientService.refreshToken();
  }
}
