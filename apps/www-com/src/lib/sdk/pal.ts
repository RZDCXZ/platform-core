import * as pal from "@haivivi/pal-sdk-ts-fetch";
import { settings } from "src/config";

// eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access -- PAL SDK client configuration requires dynamic access
(pal as any).client.setConfig({
  baseUrl: settings.pal.endpoint,
  throwOnError: true,
});

export { pal };
