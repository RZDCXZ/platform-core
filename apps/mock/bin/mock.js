const { NestFactory } = require('@nestjs/core');

const { AppModule } = require('../dist/app.module');
const { MocksService } = require('../dist/mocks');
const { settings } = require('../dist/config');
const { default: axios } = require('axios');

async function bootstrap(){
  
  console.log('clear collections ...',);
  const axiosInstance = axios.create({
    baseURL: `${settings.mock.endpoint}${settings.prefix}`,
    headers: { Authorization: `Bearer ${settings.mock.token}` },
  })
  await axiosInstance.delete('mocks/clear');
  console.log('clear collections done');

  const app = await NestFactory.createApplicationContext(AppModule);
  const mocksService = app.get(MocksService);
  await mocksService.mock();
};

bootstrap()
  .catch((err) => {
    if (axios.isAxiosError(err)) {
      // AxiosError 发生
      const formattedError = formatAxiosError(err);
      console.error(formattedError);
    } else {
      // 非 AxiosError
      console.error('An unexpected error occurred:', err);
    }
    process.exit(1);
  })
  .then(() => {
    console.log('mock done');
    process.exit(0);
  });

const formatAxiosError = (error) => {
  // 默认错误信息
  let errorMessage = 'An unknown error occurred.';

  // 检查是否有具体的响应错误信息
  if (error.response) {
    // 服务器响应的状态码不在 2xx 范围
    errorMessage = `Request failed with status code ${error.response.status}`;
    console.error(error.request);
    if (error.response.data && error.response.data.message) {
      // 如果响应中有更具体的错误信息，添加到错误消息中
      errorMessage += `: ${error.response.data.message}`;
    }
  } else if (error.request) {
    // 请求已发送但没有收到响应
    errorMessage = 'No response was received for the request.';
  } else {
    // 在设置请求时发生了错误
    errorMessage = error.message;
  }

  // 返回格式化的错误信息
  return errorMessage;
};
