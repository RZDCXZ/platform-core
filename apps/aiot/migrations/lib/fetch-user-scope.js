const axios = require('axios');

const auth_endpoint =
  process.env['AUTH_ENDPOINT'] ?? 'https://v13.uat.haivivi.com';

const authClient = axios.create({
  baseURL: auth_endpoint,
  headers: {
    'Content-Type': 'application/json',
  },
});

let token;
let isFetchingToken = false;
let fetchTokenPromise = null;
const userScopeCache = {};

// 获取 token 的函数，添加防止并发获取的机制
const fetchToken = async () => {
  if (token) {
    return token;
  }

  if (isFetchingToken) {
    return fetchTokenPromise;
  }

  isFetchingToken = true;
  fetchTokenPromise = (async () => {
    try {
      const auth_resp = await authClient.post(`/auth/v1/me/@refresh`, {
        key: process.env['AUTHENTICATION_KEY'] ?? 'root-session-key',
      });
      if (auth_resp.status !== 200) {
        throw new Error('Failed to get auth authentication token');
      }
      token = auth_resp.data.token; // 存储 token
      return token;
    } catch (error) {
      console.error('Error fetching token:', error.message);
      throw error;
    } finally {
      isFetchingToken = false;
      fetchTokenPromise = null;
    }
  })();

  return fetchTokenPromise;
};

// 获取用户的 scope，增加 token 过期处理与重试
const fetchUserScope = async (userId, retry = true) => {
  // 检查缓存
  if (userScopeCache[userId]) {
    return userScopeCache[userId];
  }

  // 确保 token 可用
  try {
    await fetchToken();
  } catch (error) {
    console.error('Unable to fetch token:', error.message);
    throw error;
  }

  try {
    // 调用 auth 服务查询 user scope
    const response = await authClient.get(`/auth/v1/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, // 添加 Bearer Token
      },
    });

    const userScope = response.data.scope;

    // 缓存结果
    if (userScope) {
      userScopeCache[userId] = userScope;
    }

    return userScope;
  } catch (error) {
    // 检查是否由于 token 过期导致的错误
    if (error.response && error.response.status === 401 && retry) {
      console.warn(
        `Token expired. Fetching new token and retrying for userId: ${userId}`,
      );
      token = null; // 重置 token

      try {
        await fetchToken(); // 重新获取 token
        return await fetchUserScope(userId, false); // 不再重试以避免无限循环
      } catch (tokenError) {
        console.error('Failed to refresh token:', tokenError.message);
        throw tokenError;
      }
    } else {
      console.error(`Failed to fetch scope for user ${userId}:`, error.message);
      throw error;
    }
  }
};

module.exports = { fetchUserScope };
