import * as palapp from "@haivivi/palapp-sdk-ts-fetch";

import { settings } from "src/config";

palapp.client.setConfig({
  baseUrl: settings.palapp.endpoint,
  throwOnError: true,
});

export { palapp };
