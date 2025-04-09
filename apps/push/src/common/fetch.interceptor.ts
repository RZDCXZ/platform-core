import { HttpException } from '@nestjs/common';

export const fetchErrorHanding = (
  error: unknown,
  response: Response,
  request: Request,
) => {
  const { message } = error as any;
  // 构建错误日志
  const errorLog = {
    message,
    method: request.method.toUpperCase(),
    url: request.url,
    headers: request.headers,
    requestData: request.body,
    ...(response && {
      statusCode: response.status,
      statusText: response.statusText,
      responseHeaders: response.headers,
      responseData: response.body,
    }),
  };

  console.error('Request error:', JSON.stringify(errorLog));

  let throwErr = error;
  if (response) {
    // @ts-expect-error -- 历史遗留问题，暂时忽略
    throwErr = new HttpException(error, response.status);
  }
  return Promise.reject(throwErr);
};
