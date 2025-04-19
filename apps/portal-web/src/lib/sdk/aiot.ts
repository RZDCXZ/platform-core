import * as aiot from "@haivivi/aiot-sdk-ts-fetch";

import { settings } from "src/config";
import { errorHanding } from "./helper";
import { injectFetchToken } from "./server-token";

aiot.client.setConfig({
  baseUrl: settings.aiot.endpoint.replace(/\/+$/, ""),
  throwOnError: true,
});

aiot.client.interceptors.request.use(injectFetchToken());
aiot.client.interceptors.error.use(errorHanding);

export { aiot };
