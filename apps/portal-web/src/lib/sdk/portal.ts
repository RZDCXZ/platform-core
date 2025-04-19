import * as portal from "@haivivi/portal-sdk-ts-fetch";

import { settings } from "src/config";
import { errorHanding } from "./helper";
import { injectFetchToken } from "./server-token";

portal.client.setConfig({
  baseUrl: settings.portal.endpoint.replace(/\/+$/, ""),
  throwOnError: true,
});

portal.client.interceptors.request.use(injectFetchToken());
portal.client.interceptors.error.use(errorHanding);

export { portal };
