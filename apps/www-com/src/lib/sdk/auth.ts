import * as auth from "@haivivi/auth-sdk-ts-fetch";

import { settings } from "src/config";

auth.client.setConfig({
  baseUrl: settings.auth.endpoint,
  throwOnError: true,
});

export { auth };
