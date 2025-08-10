import { client } from "@haivivi/portal-sdk-ts-fetch";
import { Module } from "@nestjs/common";
import { fetchErrorHanding } from "@repo/shared-module/common/fetch.interceptor";

import { AuthClientModule } from "src/auth-client";
import { injectFetchToken, settings } from "src/config";

@Module({
  imports: [AuthClientModule],
  providers: [
    {
      provide: "PORTAL_CLIENT",
      useFactory: async () => {
        client.setConfig({ baseUrl: settings.portal.endpoint });
        client.interceptors.request.use(injectFetchToken());
        client.interceptors.error.use(fetchErrorHanding);
        return client;
      },
    },
  ],
  exports: ["PORTAL_CLIENT"],
})
export class PortalClientModule {}
