import * as push from "@haivivi/push-sdk-ts-fetch";

import { settings } from "@/config";

import { errorHanding } from "./helper";
import { injectFetchToken } from "./server-token";

push.client.setConfig({
  baseUrl: settings.push.endpoint.replace(/\/+$/, ""),
  throwOnError: true,
});

push.client.interceptors.request.use(injectFetchToken());
push.client.interceptors.error.use(errorHanding);

export { push };
