import { refreshSession } from "@haivivi/auth-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";

import { settings, storage } from "src/config";

@Injectable()
export class AuthClientService {
  @Cron(CronExpression.EVERY_30_MINUTES)
  async refreshToken() {
    const { key } = settings.authentication;
    const resp = await refreshSession({
      body: {
        key,
      },
    });
    if (resp.data.token) {
      const { authentication } = storage;
      storage.authentication = {
        ...authentication,
        token: resp.data.token,
      };
    }
  }
}
