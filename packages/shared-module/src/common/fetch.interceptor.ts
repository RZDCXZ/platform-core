import { HttpException } from "@nestjs/common";

export const fetchErrorHanding = (
  error: unknown,
  response: Response,
  request: Request,
) => {
  const { message } = error as Error;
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

  console.error("Request error:", JSON.stringify(errorLog));

  let throwErr = error;
  if (response) {
    throwErr = new HttpException(error as Error, response.status);
  }
  return Promise.reject(throwErr);
};
