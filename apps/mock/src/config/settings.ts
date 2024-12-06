import { env } from './env';

export const settings = env({
  port: 9527,
  prefix: '/mock/v1',
  pal: {
    endpoint: 'https://api.platform-core-38.uat.haivivi.com',
    token:
      'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJhdXRoIiwic3ViIjoic2Vzc2lvbiIsImp0aSI6MSwibnMiOiJoYWl2aXZpLmNvbSIsInByb3ZpZGVyIjoiNjIzYzhlZWMzMDg0NGEwMDEzN2MxOTVkIiwicm9sZXMiOlsiQURNSU4iLCJVU0VSTUFOQUdFUiJdLCJ1c2VyIjoiNjIxNGZiNTFhMTg5NjYwMDEyN2Q5NjQ0IiwiYWN0aXZlIjp0cnVlLCJpYXQiOjE3MDk0NTk5NTMsImV4cCI6MTk2ODY1OTk1M30.pWPaFe5LtFB7eM_GHD1OpeQ-OMsH7abC98Z0Lj0VOq-KQNf-y7aVPyUC_HEhv2tBXYlrVEaTu8_81fVokJYWmE0-cHzZ3BTC0YmdKO8dknbEk8oVpmE3L_CDEF97fkEql1nIjN1I3OJEm5FxcxIH2nMrMCqXXNntEfy2_FFDlIQ',
    mongo: {
      url: 'mongodb://localhost:27017/haivivi-pal-dev',
    },
  },
  auth: {
    endpoint: 'https://api.platform-core-38.uat.haivivi.com',
    token:
      'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJhdXRoIiwic3ViIjoic2Vzc2lvbiIsImp0aSI6MSwibnMiOiJoYWl2aXZpLmNvbSIsInByb3ZpZGVyIjoiNjIzYzhlZWMzMDg0NGEwMDEzN2MxOTVkIiwicm9sZXMiOlsiQURNSU4iLCJVU0VSTUFOQUdFUiJdLCJ1c2VyIjoiNjIxNGZiNTFhMTg5NjYwMDEyN2Q5NjQ0IiwiYWN0aXZlIjp0cnVlLCJpYXQiOjE3MDk0NTk5NTMsImV4cCI6MTk2ODY1OTk1M30.pWPaFe5LtFB7eM_GHD1OpeQ-OMsH7abC98Z0Lj0VOq-KQNf-y7aVPyUC_HEhv2tBXYlrVEaTu8_81fVokJYWmE0-cHzZ3BTC0YmdKO8dknbEk8oVpmE3L_CDEF97fkEql1nIjN1I3OJEm5FxcxIH2nMrMCqXXNntEfy2_FFDlIQ',
    mongo: {
      url: 'mongodb://localhost:27017/haivivi-auth-dev',
    },
  },
  pms: {
    endpoint: 'https://api.platform-core-38.uat.haivivi.com',
    token:
      'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJhdXRoIiwic3ViIjoic2Vzc2lvbiIsImp0aSI6MSwibnMiOiJoYWl2aXZpLmNvbSIsInByb3ZpZGVyIjoiNjIzYzhlZWMzMDg0NGEwMDEzN2MxOTVkIiwicm9sZXMiOlsiQURNSU4iLCJVU0VSTUFOQUdFUiJdLCJ1c2VyIjoiNjIxNGZiNTFhMTg5NjYwMDEyN2Q5NjQ0IiwiYWN0aXZlIjp0cnVlLCJpYXQiOjE3MDk0NTk5NTMsImV4cCI6MTk2ODY1OTk1M30.pWPaFe5LtFB7eM_GHD1OpeQ-OMsH7abC98Z0Lj0VOq-KQNf-y7aVPyUC_HEhv2tBXYlrVEaTu8_81fVokJYWmE0-cHzZ3BTC0YmdKO8dknbEk8oVpmE3L_CDEF97fkEql1nIjN1I3OJEm5FxcxIH2nMrMCqXXNntEfy2_FFDlIQ',
    mongo: {
      url: 'mongodb://localhost:27017/haivivi-pms-dev',
    },
  },
  aiot: {
    endpoint: 'https://api.platform-core-38.uat.haivivi.com',
    token:
      'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJhdXRoIiwic3ViIjoic2Vzc2lvbiIsImp0aSI6MSwibnMiOiJoYWl2aXZpLmNvbSIsInByb3ZpZGVyIjoiNjIzYzhlZWMzMDg0NGEwMDEzN2MxOTVkIiwicm9sZXMiOlsiQURNSU4iLCJVU0VSTUFOQUdFUiJdLCJ1c2VyIjoiNjIxNGZiNTFhMTg5NjYwMDEyN2Q5NjQ0IiwiYWN0aXZlIjp0cnVlLCJpYXQiOjE3MDk0NTk5NTMsImV4cCI6MTk2ODY1OTk1M30.pWPaFe5LtFB7eM_GHD1OpeQ-OMsH7abC98Z0Lj0VOq-KQNf-y7aVPyUC_HEhv2tBXYlrVEaTu8_81fVokJYWmE0-cHzZ3BTC0YmdKO8dknbEk8oVpmE3L_CDEF97fkEql1nIjN1I3OJEm5FxcxIH2nMrMCqXXNntEfy2_FFDlIQ',
    mongo: {
      url: 'mongodb://localhost:27017/haivivi-aiot-dev',
    },
  },
  mock: {
    endpoint: 'https://api.platform-core-38.uat.haivivi.com',
    token:
      'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJhdXRoIiwic3ViIjoic2Vzc2lvbiIsImp0aSI6MSwibnMiOiJoYWl2aXZpLmNvbSIsInByb3ZpZGVyIjoiNjIzYzhlZWMzMDg0NGEwMDEzN2MxOTVkIiwicm9sZXMiOlsiQURNSU4iLCJVU0VSTUFOQUdFUiJdLCJ1c2VyIjoiNjIxNGZiNTFhMTg5NjYwMDEyN2Q5NjQ0IiwiYWN0aXZlIjp0cnVlLCJpYXQiOjE3MDk0NTk5NTMsImV4cCI6MTk2ODY1OTk1M30.pWPaFe5LtFB7eM_GHD1OpeQ-OMsH7abC98Z0Lj0VOq-KQNf-y7aVPyUC_HEhv2tBXYlrVEaTu8_81fVokJYWmE0-cHzZ3BTC0YmdKO8dknbEk8oVpmE3L_CDEF97fkEql1nIjN1I3OJEm5FxcxIH2nMrMCqXXNntEfy2_FFDlIQ',
  },
});
