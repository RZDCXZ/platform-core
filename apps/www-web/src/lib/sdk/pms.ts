import * as pms from "@haivivi/pms-sdk-ts-fetch";

import { settings } from "src/config";

pms.client.setConfig({
  baseUrl: settings.pms.endpoint,
  throwOnError: true,
});

export { pms };
