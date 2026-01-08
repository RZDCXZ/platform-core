import { env } from "@repo/ts-utils/env";

export const settings = env({
  port: 9527,
  prefix: "/palapp/v1",
  mqtt: {
    url: "mqtt://localhost:1883",
    username: "admin",
    password: "admin",
    group: "haivivi",
    prefix: "haivivi/",
    publicHost: "localhost",
    clientId: "palapp_server_" + Math.random().toString(16).substring(2, 10),
    keepalive: 20,
    reconnectPeriod: 1000,
    resubscribe: true,
  },
  mongo: {
    url: "mongodb://localhost:27017/haivivi-local",
    testBaseUrl: "mongodb://localhost:27017",
  },
  memcached: {
    url: "localhost:11211",
  },
  redis: {
    host: "localhost",
  },
  swagger: {
    username: "admin",
    password: "Hai12345",
  },
  oss: {
    domain: "https://s3.z-aliyun-stage.36node.com",
    endpoint: "https://s3.z-aliyun-stage.36node.com",
    accessKeyId: "g9YxzCl4Rrohj8Obhrst",
    accessKeySecret: "JWxBtBRpjapHc5BEn94ozswqvsTpDssrcZHt1AhX",
    bucket: "haivivi-dev",
    archiveBucket: "haivivi-archive",
    region: "cn",
    forcePathStyle: true,
    requestTimeout: 3000,
    maxSockets: 3000,
    prefix: "",
    virtualHostedStyle: false,
  },
  init: {
    namespace: {
      name: "bubblepal",
      key: "bubblepal.haivivi.cn",
    },
  },
  auth: {
    endpoint: "http://localhost:9527",
  },
  pal: {
    endpoint: "http://localhost:9529",
  },
  aiot: {
    endpoint: "http://localhost:9528",
    project: {
      key: "bubblepal.haivivi.cn",
    },
  },
  pms: {
    endpoint: "http://localhost:9530",
  },
  push: {
    endpoint: "http://localhost:9532",
  },
  www: {
    endpoint: "http://localhost:3000",
  },
  authentication: {
    key: "root-session-key",
    tokenExpiresIn: "1h",
  },
  access: {
    control: {
      file: "access.yaml",
      watch: false,
    },
  },
  json: {
    limit: "200kb",
  },
  response: {
    cache: {
      ttl: 5,
    },
  },
  checkInPoint: 5,
  userDevice: {
    cnHaiviviBubblepal: {
      ios: {
        projectKey: "",
        providerKey: "",
      },
      android: {
        projectKey: "",
        providerKey: "",
      },
      harmonyos: {
        projectKey: "",
        providerKey: "",
      },
    },
    cnHaiviviPal: {
      ios: {
        projectKey: "",
        providerKey: "",
      },
      android: {
        projectKey: "",
        providerKey: "",
      },
      harmonyos: {
        projectKey: "",
        providerKey: "",
      },
    },
  },
  virtualDeviceCheck: {
    enabled: false,
    useCache: true,
    cacheKeys: {
      character: "ACP:CHARACTER:", // CHARACTER scope 权限缓存键前缀
      deviceSeriesCode: "ACP:DEVICE_SERIES_CODE:", // DEVICE_SERIES_CODE scope 权限缓存键前缀
      userScope: "ACP:USER_SCOPE:", // USER_SCOPE scope 权限缓存键前缀
      user: "ACP:USER:", // USER scope 权限缓存键前缀
      virtualDevice: "ACP:VIRTUAL_DEVICE:", // VIRTUAL_DEVICE scope 权限缓存键前缀
      device: "ACP:DEVICE:", // DEVICE scope 权限缓存键前缀
      playlistAlbum: "PLAYLIST_ALBUM:", // 播放列表专辑缓存键前缀
    },
  },
});
