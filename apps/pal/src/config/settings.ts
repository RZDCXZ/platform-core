import { env } from "@repo/ts-utils/env";

export const settings = env({
  port: 9527,
  prefix: "/pal/v1",
  mqtt: {
    url: "mqtt://localhost:1883",
    username: "admin",
    password: "admin",
    group: "haivivi",
    prefix: "haivivi/",
    clientId: "pal_server_" + Math.random().toString(16).substring(2, 10),
    keepalive: 20,
    reconnectPeriod: 1000,
    resubscribe: true,
    virtualDeviceModified: {
      topic: "svc-push/pal/virtual-device",
      enabled: false,
    },
    voiceModified: {
      topic: "svc-push/pal/voice",
      enabled: false,
    },
    characterModified: {
      topic: "svc-push/pal/character",
      enabled: false,
    },
    chatTopicModified: {
      topic: "svc-push/pal/chat-topic",
      enabled: false,
    },
    playlistModified: {
      topic: "svc-push/pal/playlist",
      enabled: false,
    },
  },
  mongo: {
    url: "mongodb://localhost:27017/haivivi-local",
    testBaseUrl: "mongodb://localhost:27017",
    indexSync: {
      enabled: true,
      failOnError: false,
    },
  },
  memcached: {
    url: "localhost:11211",
  },
  redis: {
    host: "localhost",
  },
  redisLru: {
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
    device: {
      bu: "bubblepal",
    },
  },
  subscription: {
    triggerBufferTime: 3 * 24, // 订阅触发缓冲时间 单位：小时
  },
  auth: {
    endpoint: "http://localhost:9527",
  },
  pms: {
    endpoint: "http://localhost:9530",
  },
  aiot: {
    endpoint: "http://localhost:9528",
    project: {
      key: "bubblepal.haivivi.cn",
    },
  },
  authentication: {
    key: "root-session-key",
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
  checkInPoint: 5,
  compliance: {
    enabled: false,
    debug: false,
    mock: true,
    window: {
      virtualDevice: {
        maxResources: 5,
        maxWindowTime: 30000, // 30秒
      },
      pod: {
        maxResources: 5,
        maxWindowTime: 30000, // 30秒
      },
      podMember: {
        maxResources: 5,
        maxWindowTime: 30000, // 30秒
      },
      deviceLog: {
        maxResources: 5,
        maxWindowTime: 30000, // 30秒
      },
    },
    volc: {
      accessKeyId: "your_access_key",
      secretKey: "your_secret_key",
      appId: "your_app_id",
      accountId: "your_account_id",
    },
  },
  tus: {
    proto: "",
  },
  cache: {
    charStats: 600, // 角色统计缓存时间（秒）- 10分钟
    charRank: 600, // 角色排行缓存时间（秒）- 10分钟
    dailyTimeline: 300, // 日时序图缓存时间（秒）- 5分钟
    hourlyTimeline: 180, // 小时时序图缓存时间（秒）- 3分钟
    weeklyTimeline: 1800, // 周时序图缓存时间（秒）- 30分钟
  },
  deviceLogBackup: {
    maxRetryCount: 5, // 设备日志备份最大重试次数
  },
  accessPolicyCache: {
    enabled: false,
    cacheKeys: {
      character: "ACP:CHARACTER:", // 权限缓存键前缀
      deviceSeriesCode: "ACP:DEVICE_SERIES_CODE:", // DEVICE_SERIES_CODE scope 权限缓存键前缀
      userScope: "ACP:USER_SCOPE:", // USER_SCOPE scope 权限缓存键前缀
      user: "ACP:USER:", // USER scope 权限缓存键前缀
      virtualDevice: "ACP:VIRTUAL_DEVICE:", // VIRTUAL_DEVICE scope 权限缓存键前缀
      device: "ACP:DEVICE:", // DEVICE scope 权限缓存键前缀
      playlistAlbum: "PLAYLIST_ALBUM:", // 播放列表专辑缓存键前缀
    },
  },
});
