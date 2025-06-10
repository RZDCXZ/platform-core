import * as pal from "@haivivi/pal-sdk-ts-fetch";
import { settings } from "src/config";

pal.client.setConfig({
  baseUrl: settings.pal.endpoint,
  throwOnError: true,
});

export { pal };
