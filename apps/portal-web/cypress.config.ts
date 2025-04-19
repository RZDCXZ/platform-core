import { defineConfig } from 'cypress';

export default defineConfig({
  // defaultBrowser: "chrome",
  e2e: {
    baseUrl: 'http://localhost:3000',
    env: {
      AUTHENTICATION_KEY: 'root-session-key',
      AUTH_ENDPOINT: 'https://api.v17.uat.haivivi.com',
      AIOT_ENDPOINT: 'https://api.v17.uat.haivivi.com',
      PAL_ENDPOINT: 'https://api.v17.uat.haivivi.com',
      PMS_ENDPOINT: 'https://api.v17.uat.haivivi.com',
      PORTAL_ENDPOINT: 'https://api.v17.uat.haivivi.com',
    },
    reporter: 'spec',
    // setupNodeEvents(on, config) {
    //   // implement node event listeners here
    // },
  },

  component: {
    devServer: {
      framework: 'next',
      bundler: 'webpack',
    },
  },
});
