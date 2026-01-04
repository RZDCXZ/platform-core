import { createClient } from "@hey-api/client-fetch";

import { PORTAL_ENDPOINT } from "src/config";

import { errorHanding, injectFetchToken } from "./helper";

const portalClient = createClient({
  baseUrl: PORTAL_ENDPOINT.replace(/\/+$/, "") + "/portal/v1",
  throwOnError: true,
});

portalClient.interceptors.request.use(injectFetchToken());
portalClient.interceptors.error.use(errorHanding);

export { portalClient };
