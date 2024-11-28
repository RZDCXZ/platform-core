import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { Module } from '@nestjs/common';
import axios from 'axios';

import { axiosErrorHanding } from 'src/common';
import { injectToken, settings } from 'src/config';

import { AuthClientService } from './auth-client.service';

@Module({
  providers: [
    AuthClientService,
    {
      provide: 'AUTH_CLIENT',
      useFactory: async () => {
        const authInstance = axios.create({
          baseURL: settings.auth.endpoint,
        });
        authInstance.interceptors.request.use(injectToken());
        authInstance.interceptors.response.use(
          (response) => response,
          axiosErrorHanding,
        );
        return new CoreAPIClient(authInstance);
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
