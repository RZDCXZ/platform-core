import { Injectable, NestMiddleware } from '@nestjs/common';
import { tryParseJSON } from '@repo/ts-utils/helpers';
import { removeNullValue } from '@repo/ts-utils/helpers';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class FieldNullMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction): void {
    const originalSend = response.send;

    response.send = (body) => {
      const jsonBody = tryParseJSON(body);

      if (jsonBody) {
        removeNullValue(jsonBody);
        return originalSend.call(response, JSON.stringify(jsonBody));
      } else {
        return originalSend.call(response, body);
      }
    };

    next();
  }
}
