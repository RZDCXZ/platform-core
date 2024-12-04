const axios = require('axios');
const { settings } = require('../../dist/src/config');

const auth_endpoint = settings.auth.endpoint;
const authClient = axios.create({
  baseURL: auth_endpoint,
  headers: {
    'Content-Type': 'application/json',
  },
});

let token;
const userScopeCache = {}; // 使用对象作为缓存

// 获取 token 的函数
const fetchToken = async () => {
  if (!token) {
    const auth_resp = await authClient.post(`/auth/v1/me/@refresh`, {
      key: settings.authentication.key,
    });
    if (auth_resp.status !== 200) {
      throw new Error('Failed to get auth authentication token');
    }
    token = auth_resp.data.token; // 存储 token
  }
};

// 获取用户的 scope
const fetchUserScope = async (userId) => {
  // 检查缓存
  if (userScopeCache[userId]) {
    return userScopeCache[userId];
  }

  // 确保 token 可用
  await fetchToken();

  try {
    // 调用 auth 服务查询 user scope
    const response = await authClient.get(`/auth/v1/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, // 添加 Bearer Token
      },
    });
    const userScope = response.data.scope;

    // 缓存结果
    userScopeCache[userId] = userScope; // 使用对象的属性存储缓存
    return userScope;
  } catch (error) {
    console.error(`Failed to fetch scope for user ${userId}:`, error.message);
    throw error;
  }
};

module.exports = { fetchUserScope };
