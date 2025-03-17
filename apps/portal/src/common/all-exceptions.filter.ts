import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { lodash } from '@repo/ts-utils/lodash';
import { Response } from 'express';

interface ErrorResponse {
  status: number;
  code: string;
  message: string;
  details?: any;
  timestamp?: string;
  path?: string;
}

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: any, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let errorResponse: ErrorResponse;

    if (exception instanceof HttpException) {
      const cause = exception.getResponse();
      const status = exception.getStatus();
      const code = lodash.get(cause, 'code', `ERROR_${status}`);
      const message = lodash.get(cause, 'message', exception.message);
      const details = lodash.get(cause, 'details', undefined);

      errorResponse = {
        status,
        code,
        message,
        details,
        timestamp: new Date().toISOString(),
        path: request.url,
      };
    } else {
      // 处理所有其他未预期的异常
      this.logger.error(
        `Unhandled exception: ${exception.message}`,
        exception.stack,
      );

      errorResponse = {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        code: 'INTERNAL_SERVER_ERROR',
        message: '服务器内部错误',
        timestamp: new Date().toISOString(),
        path: request.url,
      };
    }

    // 记录错误日志
    this.logger.error(`${errorResponse.code} - ${errorResponse.message}`, {
      path: request.url,
      method: request.method,
      body: request.body,
      query: request.query,
      headers: request.headers,
      params: request.params,
      error: {
        ...errorResponse,
        stack: exception.stack, // 添加错误堆栈信息
      },
    });

    response.status(errorResponse.status).json(errorResponse);
  }
}
