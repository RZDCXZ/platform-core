import { ThrottlerGuard } from "@nestjs/throttler";

export class UserThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, any>): Promise<string> {
    return req.user.subject;
  }
}
