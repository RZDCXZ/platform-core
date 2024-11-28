const axios = require('axios');
const { settings } = require('../../dist/config');
const { SerialNumber } = require('../../dist/device-log/utilities/sn');

const auth_endpoint = settings.auth.endpoint;
const authClient = axios.create({
  baseURL: auth_endpoint,
  headers: {
    'Content-Type': 'application/json',
  },
});

const aiot_endpoint = settings.aiot.endpoint;
const aiotClient = axios.create({
  baseURL: aiot_endpoint,
  headers: {
    'Content-Type': 'application/json',
  }
})

let token;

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

// 获取DeviceSeries
const fetchDeviceSeries = async (gearIds) => {
  // 确保 token 可用
  await fetchToken();
  if (!gearIds || gearIds.length === 0) {
    return [];
  }

  let gears = [];
  try {
    const queryStr = gearIds.map((gearId) => `id=${gearId}`).join('&');
    const response = await aiotClient.get(`/aiot/v1/projects/${settings.aiot.project.key}/gears?${queryStr}`, {
      headers: {
        Authorization: `Bearer ${token}`, // 添加 Bearer Token
      },
    });
    gears = response.data;
    const deviceSeries = gears.map((gear) => {
      return SerialNumber.decodeSn(gear.sn).model;
    });
    return [...new Set(deviceSeries)];
  } catch (error) {
    console.error(`Failed to fetch device series, gearIds: ${gearIds}, sn: ${gears.map(v => v.sn)}`, error.message);
    throw error;
  }
};

module.exports = { fetchDeviceSeries };
