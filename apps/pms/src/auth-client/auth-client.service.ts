import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { settings, storage } from 'src/config';

@Injectable()
export class AuthClientService {
  constructor(
    @Inject('AUTH_CLIENT') private readonly authClient: CoreAPIClient,
  ) {}

  @Cron(CronExpression.EVERY_30_MINUTES)
  async refreshToken() {
    const { key } = settings.authentication;
    const resp = await this.authClient.refreshSession({
      body: {
        key,
      },
    });
    if (resp.data.token) {
      const { authentication } = storage;
      storage.authentication = { ...authentication, token: resp.data.token };
    }
  }
}
