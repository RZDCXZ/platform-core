import { CacheTTL } from "@nestjs/cache-manager";
import { applyDecorators, SetMetadata, UseInterceptors } from "@nestjs/common";

import { SetCacheInterceptor } from "./cache.interceptor";

export const CACHE_USE_USER_KEY = "cacheUseUser";

/**
 * Cache 装饰器
 * @param useUser 是否将 userId 加入 cache key
 * @param ttl 缓存过期时间（秒），默认 60 秒
 */
export const Cache = (useUser: boolean, ttl: number = 60) =>
  applyDecorators(
    SetMetadata(CACHE_USE_USER_KEY, useUser),
    UseInterceptors(SetCacheInterceptor),
    CacheTTL(ttl),
  );
