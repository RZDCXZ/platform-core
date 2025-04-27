/**
 * 内置角色 不可删除和调整
 */
export const BuiltInRoles = { user: 'USER', userManager: 'USERMANAGER' };

// export const MAX_TABLE_RECORDS = 50000;
// export const MAX_BATCH_REMOVE_RECORDS = 2000;

export const CACHE_SETTINGS = [
  {
    method: 'get',
    path: '/pal/v1/virtual-devices',
    cancel: [
      { method: 'post', path: '/pal/v1/virtual-devices' },
      { method: 'patch', path: '/pal/v1/virtual-devices' },
      { method: 'delete', path: '/pal/v1/virtual-devices' },
      { method: 'put', path: '/pal/v1/virtual-devices' },
    ],
  },
  {
    method: 'get',
    path: '/pal/v1/characters',
    cancel: [
      { method: 'post', path: '/pal/v1/characters' },
      { method: 'patch', path: '/pal/v1/characters' },
      { method: 'delete', path: '/pal/v1/characters' },
      { method: 'put', path: '/pal/v1/characters' },
    ],
  },
  {
    method: 'get',
    path: '/pal/v1/users',
    cancel: [
      { method: 'post', path: '/pal/v1/users' },
      { method: 'patch', path: '/pal/v1/users' },
      { method: 'delete', path: '/pal/v1/users' },
      { method: 'put', path: '/pal/v1/users' },
    ],
  },
  {
    method: 'post',
    path: '/pms/v1/devices/@getBySn',
    cancel: [
      { method: 'patch', path: '/pms/v1/devices/@getBySn' },
      { method: 'delete', path: '/pms/v1/devices/@getBySn' },
      { method: 'put', path: '/pms/v1/devices/@getBySn' },
    ],
  },
];

export const IP_CHARACTER_FILTER_VIEWS_KEY = 'ip-character-filter-views';
export const ART_ASSET_FILTER_VIEWS_KEY = 'art-asset-filter-views';
export const VOICE_FILTER_VIEWS_KEY = 'voice-filter-views';
