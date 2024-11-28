import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

import { tryParseJSON } from 'src/lib/lang/json';
import { removeNullValue } from 'src/lib/lang/object';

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
