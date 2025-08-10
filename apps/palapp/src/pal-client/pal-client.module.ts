import { client } from "@haivivi/pal-sdk-ts-fetch";
import { Module } from "@nestjs/common";
import { fetchErrorHanding } from "@repo/shared-module/common/fetch.interceptor";

import { injectFetchToken, settings } from "src/config";

@Module({
  providers: [
    {
      provide: "PAL_CLIENT",
      useFactory: async () => {
        client.setConfig({ baseUrl: settings.pal.endpoint });
        client.interceptors.request.use(injectFetchToken());
        client.interceptors.error.use(fetchErrorHanding);
        return client;
      },
    },
  ],
  exports: ["PAL_CLIENT"],
})
export class PalClientModule {}
