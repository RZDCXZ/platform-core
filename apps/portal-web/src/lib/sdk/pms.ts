import * as pms from "@haivivi/pms-sdk-ts-fetch";

import { settings } from "src/config";
import { errorHanding } from "./helper";
import { injectFetchToken } from "./server-token";

pms.client.setConfig({
  baseUrl: settings.pms.endpoint.replace(/\/+$/, ""),
  throwOnError: true,
});

pms.client.interceptors.request.use(injectFetchToken());
pms.client.interceptors.error.use(errorHanding);

export { pms };
