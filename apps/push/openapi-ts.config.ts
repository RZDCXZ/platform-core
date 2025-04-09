import { defineConfig } from '@hey-api/openapi-ts';
import sharedConfig from '@repo/hey-api-config/openapi-ts.config';

export default defineConfig({
  ...sharedConfig,
  output: '../../packages/push-sdk-ts/src',
});
