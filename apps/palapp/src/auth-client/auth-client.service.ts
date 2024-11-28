import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import axios from 'axios';

import { settings, storage } from 'src/config';

@Injectable()
export class AuthClientService {
  @Cron(CronExpression.EVERY_30_MINUTES)
  async refreshToken() {
    const authClient = new CoreAPIClient(
      axios.create({
        baseURL: settings.auth.endpoint,
      }),
    );
    const { key } = settings.authentication;
    const resp = await authClient.refreshSession({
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
