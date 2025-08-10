import { client } from "@haivivi/push-sdk-ts-fetch";
import { Module } from "@nestjs/common";
import { fetchErrorHanding } from "@repo/shared-module/common/fetch.interceptor";

import { injectFetchToken, settings } from "src/config";

@Module({
  providers: [
    {
      provide: "PUSH_CLIENT",
      useFactory: async () => {
        client.setConfig({ baseUrl: settings.push.endpoint });
        client.interceptors.request.use(injectFetchToken());
        client.interceptors.error.use(fetchErrorHanding);
        return client;
      },
    },
  ],
  exports: ["PUSH_CLIENT"],
})
export class PushClientModule {}
