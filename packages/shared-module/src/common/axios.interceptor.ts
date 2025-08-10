import { HttpException } from "@nestjs/common";

export const axiosErrorHanding = (error: any) => {
  const { config, response } = error;

  // 构建错误日志
  const errorLog = {
    message: error.message,
    method: config.method.toUpperCase(),
    url: config.url,
    headers: config.headers,
    requestData: config.data,
    ...(response && {
      statusCode: response.status,
      statusText: response.statusText,
      responseHeaders: response.headers,
      responseData: response.data,
    }),
  };

  console.error("Request error:", JSON.stringify(errorLog));

  let throwErr = error;
  if (error.response) {
    throwErr = new HttpException(
      error.response.data || error.message,
      error.response.status,
      error.response.data,
    );
  }
  return Promise.reject(throwErr);
};
