const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

const serviceName = process.argv[2];
console.log(`正在处理服务: ${serviceName}`);

const root = process.cwd().includes(`/apps/${serviceName}`)
  ? path.resolve(process.cwd(), '../..')
  : process.cwd();

const envPath = path.resolve(root, 'apps', serviceName, '.env');
console.log(`查找环境变量文件: ${envPath}`);

if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  console.log(`没有找到 ${envPath} 文件，无依赖服务`);
  process.exit(0);
}

const waitFor = process.env.WAIT_FOR_SERVICE;
if (!waitFor) {
  console.log(`服务 ${serviceName} 没有配置依赖服务，跳过等待`);
  process.exit(0);
}

const serviceUrls = waitFor
  .split(',')
  .filter(Boolean)
  .map((s) => s.trim());
if (serviceUrls.length === 0) {
  console.log(`服务 ${serviceName} 的依赖配置为空，跳过等待`);
  process.exit(0);
}

console.log(`需要等待 ${serviceUrls.length} 个依赖服务...`);

async function checkUrlHealth(serviceUrl) {
  try {
    const response = await fetch(serviceUrl, {
      method: 'GET',
      timeout: 3000,
    });
    return response.status === 200;
  } catch (error) {
    return false;
  }
}

async function waitForSingleService(serviceUrl, maxRetries = 60) {
  console.log(`正在等待服务 ${serviceUrl} 启动...`);

  for (let retries = 0; retries < maxRetries; retries++) {
    if (await checkUrlHealth(serviceUrl)) {
      console.log(`✅ 服务 ${serviceUrl} 已就绪`);
      return true;
    }

    if (retries % 5 === 0) {
      console.log(`仍在等待 ${serviceUrl}... (${retries}/${maxRetries})`);
    }
    await new Promise((r) => setTimeout(r, 1000));
  }

  console.error(`❌ 等待 ${serviceUrl} 超时，可能无法正常工作`);
  return false;
}

async function waitForAllServices() {
  for (const serviceUrl of serviceUrls) {
    if (!(await waitForSingleService(serviceUrl))) {
      return false;
    }
  }
  return true;
}

waitForAllServices()
  .then((success) => {
    if (success) {
      console.log('✅ 所有依赖服务都已就绪');
      process.exit(0);
    } else {
      console.error('❌ 部分依赖服务未就绪，启动可能不完整');
      process.exit(1);
    }
  })
  .catch((err) => {
    console.error('等待依赖服务时发生错误:', err);
    process.exit(1);
  });
