import {
  CACHE_MANAGER,
  CacheInterceptor,
  CACHE_TTL_METADATA,
} from "@nestjs/cache-manager";
import {
  CACHE_KEY_METADATA,
  CacheStore,
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { lodash } from "@repo/ts-utils/lodash";
import { Response } from "express";
import { map, Observable, of, tap } from "rxjs";

import { CACHE_USE_USER_KEY } from "./cache.decorator";

function compileKey(keyStr: string, data: any) {
  if (!keyStr) return keyStr;
  if (!data) return keyStr;
  if (lodash.isArray(data)) return keyStr;
  const keys = Object.keys(data);
  let result = keyStr;

  keys.forEach((k) => {
    result = result.replace(`:${k}`, data[k]);
  });
  return result;
}

@Injectable()
export class ListWithTotalHeaderInterceptor implements NestInterceptor {
  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    return next
      .handle()
      .pipe(
        tap(({ count }) => {
          const request = context.switchToHttp().getRequest();
          request.res.set("X-Total-Count", count.toString());
        }),
      )
      .pipe(map(({ list }) => list));
  }
}

@Injectable()
export class UnsetCacheInterceptor implements NestInterceptor {
  constructor(
    @Inject(CACHE_MANAGER) private cacheService: CacheStore,
    private reflector: Reflector,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    let cacheKey = this.reflector.getAllAndOverride<string>(
      CACHE_KEY_METADATA,
      [context.getHandler(), context.getClass()],
    );

    // cacheKey 不存在时，用 url 作为 key
    if (context.getType() === "http") {
      const request = context.switchToHttp().getRequest();
      const { query, body, params, url } = request;
      if (!cacheKey) cacheKey = url;
      else
        cacheKey = compileKey(cacheKey, {
          query,
          body,
          params,
          ...query,
          ...body,
          ...params,
        });
    }

    if (context.getType() === "rpc") {
      const ctx = context.switchToRpc();
      const payload = ctx.getData();
      cacheKey = compileKey(cacheKey, {
        payload,
        ...payload,
      });
    }

    return next.handle().pipe(
      tap((data) => {
        // 从返回结果构造 key
        cacheKey = compileKey(cacheKey, data?.toJSON ? data.toJSON() : data);
        // 清除缓存
        typeof cacheKey === "string" && // cacheKey 可能用逗号分隔 多个 key
          cacheKey.split(",").forEach((key) => this.cacheService.del?.(key));
      }),
    );
  }
}

@Injectable()
export class SetCacheInterceptor extends CacheInterceptor {
  trackBy(context: ExecutionContext): string | undefined {
    let cacheKey = this.reflector.getAllAndOverride<string>(
      CACHE_KEY_METADATA,
      [context.getHandler(), context.getClass()],
    );

    const useUser = this.reflector.get<boolean>(
      CACHE_USE_USER_KEY,
      context.getHandler(),
    );

    if (context.getType() === "http") {
      const request = context.switchToHttp().getRequest();
      const { body, params, url, query } = request;

      // 本次请求忽略 cache
      if (query.noCache) {
        delete query.noCache;
        return undefined;
      }

      if (!cacheKey) cacheKey = url;
      else
        cacheKey = compileKey(cacheKey, {
          query,
          body,
          params,
          ...query,
          ...body,
          ...params,
        });

      // 如果需要使用用户身份，将用户 ID 添加到缓存键中
      if (useUser && request.user?.subject) {
        cacheKey += `:user-${request.user.subject}`;
      }
    }

    if (context.getType() === "rpc") {
      const ctx = context.switchToRpc();
      const payload = ctx.getData();

      // 本次请求忽略 cache
      if (payload.noCache) {
        delete payload.noCache;
        return undefined;
      }

      cacheKey = compileKey(cacheKey, {
        payload,
        ...payload,
      });
    }

    return cacheKey || super.trackBy(context);
  }
  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    if (context.getType() !== "http") {
      return super.intercept(context, next);
    }
    const res = context.switchToHttp().getResponse<Response>();
    const key = this.trackBy(context);
    if (!key) {
      res.setHeader("X-Cache", "MISS");
      return next.handle();
    }

    const cached = await this.cacheManager.get(key);

    if (cached) {
      if (cached.headers) {
        for (const [h, v] of Object.entries(cached.headers)) {
          res.setHeader(h, v as string);
        }
      }
      res.setHeader("X-Cache", "HIT");
      return of(cached.body);
    }
    res.setHeader("X-Cache", "MISS");
    return next.handle().pipe(
      tap(async (body) => {
        const headers: Record<string, string> = {};
        //缓存指定header
        const headerKeys = ["X-Total-Count", "Content-Type"];
        for (const key of headerKeys) {
          const val = res.getHeader(key);
          if (val) {
            headers[key] = String(val);
          }
        }
        const ttl =
          this.reflector.get<number>(
            CACHE_TTL_METADATA,
            context.getHandler(),
          ) || 60;
        await this.cacheManager.set(key, { body, headers }, { ttl });
      }),
    );
  }
}
