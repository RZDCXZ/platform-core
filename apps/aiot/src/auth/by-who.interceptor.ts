import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { Observable } from "rxjs";

@Injectable()
export class ByWhoInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    const userId = lodash.get(request, "user.subject");
    const urlHasAtSign =
      typeof request.url === "string" && request.url.includes("@");
    if (userId && request.body) {
      if (request.method === "POST") {
        if (urlHasAtSign) {
          // If the URL contains an '@', it is likely a PATCH request
          request.body.updateBy = userId;
        } else {
          request.body.createBy = userId;
        }
      }
      if (request.method === "PUT" || request.method === "PATCH")
        request.body.updateBy = userId;
      if (request.method === "DELETE") {
        request.body.deleteBy = userId;
        request.body.deleteAt = new Date();
      }
    }
    return next.handle();
  }
}
